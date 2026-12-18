// Littlewood 3D Stage Runtime
// 1. fitStage: mounts renderer into .stage, adapts framing via ResizeObserver, adds quiet HUD controls (Reset / Pause) + dblclick/R/Space shortcuts.
// 2. createLoop: unified requestAnimationFrame manager with dt clamp, visibilitychange pause, and WebGL context-lost fallback.

export function fitStage({
  camera,
  renderer,
  controls,
  radius = 5,
  extent,
  canMove = () => true,
  onReset,
  onTogglePause,
  initialPaused = false,
} = {}) {
  const stage = document.querySelector('.stage');
  stage.appendChild(renderer.domElement);

  // Ensure the active experiment tab in the topbar is scrolled cleanly into view
  const activeNav = document.querySelector('.exp-nav a[aria-current="page"]');
  if (activeNav && activeNav.scrollIntoView) {
    activeNav.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' });
  }

  const initTarget = controls.target.clone();
  const initOffset = camera.position.clone().sub(initTarget);
  const base = initOffset.length();
  const initDir = initOffset.clone().normalize();
  let fitDist = base;
  const [hw, hh] = extent || [radius, radius];

  function calcDist() {
    const tanHalf = Math.tan(camera.fov * Math.PI / 360);
    return Math.max(base, hw / (tanHalf * camera.aspect), hh / tanHalf);
  }

  function layout() {
    const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight);
    renderer.setSize(W, H);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const d = calcDist();
    if (canMove()) {
      camera.position.sub(controls.target).multiplyScalar(d / fitDist).add(controls.target);
    }
    fitDist = d;
    controls.maxDistance = Math.max(controls.maxDistance, d * 1.6);
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let resetAnim = null;

  function cancelReset() { resetAnim = null; }
  renderer.domElement.addEventListener('pointerdown', cancelReset);
  renderer.domElement.addEventListener('wheel', cancelReset, { passive: true });

  function resetView() {
    if (!canMove()) return;
    fitDist = calcDist();
    const endPos = initTarget.clone().addScaledVector(initDir, fitDist);
    if (reduceMotion) {
      controls.target.copy(initTarget);
      camera.position.copy(endPos);
      controls.update();
      if (onReset) onReset();
      return;
    }
    const startPos = camera.position.clone();
    const startTarget = controls.target.clone();
    const startTime = performance.now();
    const duration = 420;
    const token = {};
    resetAnim = token;
    if (onReset) onReset();
    function stepReset(now) {
      if (resetAnim !== token || !canMove()) return;
      const t = Math.min(1, (now - startTime) / duration);
      const k = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(startPos, endPos, k);
      controls.target.lerpVectors(startTarget, initTarget, k);
      controls.update();
      if (t < 1) requestAnimationFrame(stepReset);
      else resetAnim = null;
    }
    requestAnimationFrame(stepReset);
  }

  // Quiet bottom-left instrument HUD inside the obsidian 3D chamber
  const hud = document.createElement('div');
  hud.className = 'stage-hud';
  const hint = document.createElement('span');
  hint.className = 'hud-hint';
  hint.textContent = '拖动旋转 · 滚轮缩放';
  hud.appendChild(hint);

  let pauseBtn = null;
  let pausedState = !!initialPaused;
  function setPausedUI(p) {
    pausedState = !!p;
    if (!pauseBtn) return;
    pauseBtn.setAttribute('aria-pressed', String(pausedState));
    pauseBtn.textContent = pausedState ? '继续' : '暂停';
  }

  if (onTogglePause) {
    pauseBtn = document.createElement('button');
    pauseBtn.type = 'button';
    pauseBtn.title = '暂停或继续动画（快捷键 Space）';
    setPausedUI(pausedState);
    pauseBtn.addEventListener('click', () => {
      const next = onTogglePause();
      if (typeof next === 'boolean') setPausedUI(next);
      else setPausedUI(!pausedState);
    });
    hud.appendChild(pauseBtn);
  }

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = '复位视角';
  resetBtn.title = '回到初始构图（双击画面或按 R）';
  resetBtn.addEventListener('click', resetView);
  hud.appendChild(resetBtn);
  stage.appendChild(hud);

  renderer.domElement.addEventListener('dblclick', resetView);
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'r' || e.key === 'R') {
      resetView();
    } else if (e.code === 'Space' && onTogglePause && tag !== 'BUTTON') {
      e.preventDefault();
      const next = onTogglePause();
      if (typeof next === 'boolean') setPausedUI(next);
      else setPausedUI(!pausedState);
    }
  });

  if (window.ResizeObserver) new ResizeObserver(layout).observe(stage);
  else addEventListener('resize', layout);
  layout();

  layout.reset = resetView;
  layout.setPaused = setPausedUI;
  layout.setLocked = locked => {
    stage.classList.toggle('locked', !!locked);
    resetBtn.hidden = !!locked;
    hint.textContent = locked ? '按 Esc 退出视角' : '拖动旋转 · 滚轮缩放';
  };
  return layout;
}

export function createLoop(tick, { canvas } = {}) {
  let running = false;
  let raf = 0;
  let last = 0;
  let lost = false;

  function step(now) {
    raf = 0;
    if (!running || lost) return;
    const dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1000)) : 0.016;
    last = now;
    tick(dt, now);
    if (running && !lost) raf = requestAnimationFrame(step);
  }

  function start() {
    if (running || lost || document.hidden) return;
    running = true;
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(step);
  }

  function stop() {
    running = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  if (canvas) {
    const stage = document.querySelector('.stage');
    let msgEl = null;
    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      lost = true;
      stop();
      if (stage && !msgEl) {
        msgEl = document.createElement('div');
        msgEl.className = 'webgl-fallback';
        msgEl.textContent = '3D 渲染上下文已暂停，刷新页面可恢复显示。';
        stage.appendChild(msgEl);
      }
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      if (msgEl) { msgEl.remove(); msgEl = null; }
      start();
    });
  }

  return { start, stop };
}
