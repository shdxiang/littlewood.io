<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="public/logo.svg"><img src="docs/logo-light.svg" alt="Littlewood" width="300"></picture></p>

<p align="center">直觉之外，另有秩序。<br><a href="https://littlewood.io">littlewood.io</a></p>

每篇只问一个看起来不可能的科学问题，用一个可以转、可以动手的 3D 场景把它讲明白。

![首页](docs/home.webp)

## 页面

| | |
|---|---|
| ![双稳态旋转球](docs/bistable.webp) | **[画面没变，为什么只靠想就能让球倒转？](https://littlewood.io/bistable-sphere)**<br>只有单向流动一层彩色短纹的旋转球。可以从侧面拉开看清外凸与内凹两种立体解、直接“站进球内”看凹面内壁、拉高深度线索打破错觉。 |
| ![黎曼猜想](docs/riemann.webp) | **[黎曼猜想：所有零点都在一条线上吗？](https://littlewood.io/riemann-hypothesis)**<br>零点地形：高度正比于偏离临界线的距离，前 20 个零点锁在谷底。可以加零点、放一个假想反例看它被迫成四个一组。 |
| ![太空恐高](docs/space.webp) | **[在太空失重，还会恐高吗？](https://littlewood.io/space-acrophobia)**<br>抓着空间站扶手，切到航天员眼中低头看 400 km 下的地球；转个身让地球到头顶，恐惧消失。 |
| ![流体静力学](docs/hydro.webp) | **[为什么 1 千克的薄层水，仍可能让挡板承受 1000 吨力？](https://littlewood.io/hydrostatic-paradox)**<br>斜面水槽里插一块新挡板、拖动两板距离、换成固体，看原挡板上的力为什么纹丝不动。 |
| ![太空扳手](docs/tennis.webp) | **[为什么一把 T 形扳手在太空中绕中间轴一转，就会自己反复翻面？](https://littlewood.io/tennis-racket-theorem)**<br>四阶龙格-库塔欧拉刚体实时积分：切换短轴、中间轴与长轴，叠加角动量球与 8 字分界线，看清鞍点失稳。 |
| ![北极航线](docs/great-circle.webp) | **[地图上绕去北极的大弯航线，为什么反而是最短的直线？](https://littlewood.io/great-circle)**<br>拖动滑块把 3D 地球平滑展开为墨卡托平面，对比北京到纽约的大圆航线与地图直线，同速放飞两架飞机直观验真。 |
| ![引力弹弓](docs/gravity-assist.webp) | **[探测器不烧一滴燃料，怎么靠“借道”一颗行星就被甩出太阳系？](https://littlewood.io/gravity-assist)**<br>在行星静止参考系与太阳系视角间平滑切换，叠加实时速度向量三角形，看方向偏转如何变成速度暴涨。 |
| ![直棍穿弯缝](docs/straight-line.webp) | **[一根笔直的铁棍，怎么能斜着穿过一道弯曲的缝，却一点不碰边？](https://littlewood.io/straight-line-curve)**<br>倾斜直杆绕竖轴旋转穿过多块玻璃板上的双曲线狭缝，开启扫过轨迹与反向直纹，看两族直线织出单叶双曲面。 |
| ![剪开莫比乌斯带](docs/mobius.webp) | **[把一条纸带沿中线一刀剪开，为什么没有分成两半，反而变出一个大环？](https://littlewood.io/mobius-cut)**<br>切换 0 / 半扭 / 全扭或改沿 1/3 处下剪，剪刀沿带面走完后纸带平滑松弛为大单环、独立双环或互扣链环。 |
| ![最速降线](docs/brachistochrone.webp) | **[两点之间直线最短，为什么沿着弯路滑下去反而更快？](https://littlewood.io/brachistochrone)**<br>直线、圆弧与摆线三条轨道同屏竞速，再切到不同高度同时放验证等时性，开启滚动圆揭示摆线几何由来。 |

## 结构

静态站点，无构建步骤，全部在 `public/`：

- `index.html` 首页：暖纸面编辑部封面 + 实时黎曼 3D 观测窗 + 可按主题筛选的图版目录
- 10 个 3D 实验工作台（`bistable-sphere.html`、`riemann-hypothesis.html`、`space-acrophobia.html`、`hydrostatic-paradox.html`、`tennis-racket-theorem.html`、`great-circle.html`、`gravity-assist.html`、`straight-line-curve.html`、`mobius-cut.html`、`brachistochrone.html`），共用 `design.css`（统一设计令牌）、`scene.css`（桌面左暗室 3D 舞台 / 右暖纸面面板 + 顶部横向可滚动切换栏，移动端上下自然滚动）和 `scene.js`（舞台自适应、HUD 复位/暂停控件与后台节能）
- `mark.svg` / `favicon.svg` / `logo.svg` 同源几何标志（墨黑方章 + 朱红临界线 + 锁定零点）
- three.js r128 自托管在 `vendor/`，CSP 只允许本站资源

## 部署

Cloudflare Worker 静态资源，域名 littlewood.io。push 到 `main` 自动部署，或手动：

```sh
npx wrangler deploy
```
