// 全屏 three.js 示意页共用：
// 1. fitStage：把渲染器装进 .stage，按尺寸自适应相机，支持双击画布或按 R 复位视角。
// 2. createLoop：统一管理 requestAnimationFrame、dt 限幅、切后台自动暂停、以及 WebGL 上下文丢失降级提示。

export function fitStage({ camera, renderer, controls, radius = 5, extent, canMove = () => true, onReset } = {}) {
  const stage = document.querySelector('.stage');
  stage.appendChild(renderer.domElement);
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

  function resetView() {
    if (!canMove()) return;
    fitDist = calcDist();
    controls.target.copy(initTarget);
    camera.position.copy(initTarget).addScaledVector(initDir, fitDist);
    controls.update();
    if (onReset) onReset();
  }

  renderer.domElement.addEventListener('dblclick', resetView);
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'r' || e.key === 'R') resetView();
  });

  if (window.ResizeObserver) new ResizeObserver(layout).observe(stage);
  else addEventListener('resize', layout);
  layout();
  layout.reset = resetView;
  layout.setLocked = locked => stage.classList.toggle('locked', !!locked);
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
