# 云上邮局 · SKY POST

驾驶一架红色双翼机，把四页信送到风车岛、晚钟湾、星潮海和朝曦港。

[下载单文件游戏](https://github.com/fenghualu-bb/SkyPost/releases/download/v1.0.0/SkyPost.html) · [下载完整收藏版](https://github.com/fenghualu-bb/SkyPost/releases/download/v1.0.0/SkyPost-v1.0.0.zip) · [飞行手册](dist/飞行手册.txt)

![从风车岛到朝曦港的四段航线](docs/sky-post.jpg)

## 开始飞行

下载单文件游戏，用支持 WebGL 2 的浏览器打开。克隆仓库后也可以直接双击 `dist/云上邮局.html`。游戏可离线运行。

- 按方向键或拖动鼠标驾驶，按住空格加速，按 R 翻滚。按 H 让猫咪自动领航。
- 按 P 定格拍照，拖动镜头取景，保存带有邮票与邮戳的明信片。
- 点击封面上的鲸，弹奏八颗星星，导出一首 45 秒的立体声 WAV。
- 送完四页信后，可以写下回信，打印出来折成 07 号纸飞机。

完整收藏版还收录了四首原创配乐、四张 3200 × 2000 壁纸、A4 折纸图纸和飞行手册。所有游玩数据都保存在当前浏览器的本机存储中。移动文件或换浏览器后可能无法读取旧存档。

## 从源码构建

构建使用 Node.js、npm、esbuild 和 Three.js。程序、字体子集、云层纹理和声音合成器都打包在一个 HTML 文件内。发布后不需要服务器。

```sh
npm ci
npm run build
npm test
```

`npm test` 在 120、60、30 帧和低帧率条件下模拟四条航线，分别覆盖手动、拖动、无输入和自动领航，以及常速和加速。它也会检查折纸模板的转义与邮票图案的唯一标识。

如已安装 Google Chrome，可以运行 `npm run test:browser`。完整流程先在测试版本中推进飞行时钟并实际点击界面，验证拍照、通关、印制回信和存档，再单独打开无测试接口的发行版，验证演奏、导出、驾驶、拍照和自由飞行。脚本只使用独立的无头浏览器配置。

## 作品结构

- `src/main.js` 管理场景、操作、来信、集邮册和存档。
- `src/world.js`、`air.js`、`islands.js` 构建天空、海洋、浮岛、相机与灯光。
- `src/plane.js`、`whale.js`、`flock.js` 是程序建模的双翼机、飞行员、鲸与沿途生物。
- `src/flight.js`、`effects.js` 负责飞行、金环交点判定和尾迹。
- `src/audio.js` 根据乐谱合成四个乐章。专辑使用相同的音色，另有专门写的尾声。
- `src/constellation.js` 和 `harp.js` 负责星空演奏、循环和立体声 WAV 编配。
- `src/stamps.js`、`print.js`、`fold.js` 负责四枚矢量邮票、明信片和折纸信。
- `tools/clouds.cpp` 离线计算云层密度与采光，`tools/atlas.cjs` 编码灰度和透明度。发布资源已包含四张生成的纹理。
- `tools/subset.py` 生成字形子集，重做子集时需要 FontTools 和 Brotli。字体原始许可及 Three.js 的许可均随发行版提供。

## 可选的实体与音乐附件

使用 `npm run paper` 生成两页 A4 图纸。游戏内使用同一套 SVG 模板，会把回信内容排进折好的机翼内侧。使用 `npm run wallpapers` 重新渲染四张 3200 × 2000 桌面壁纸。这两项操作需安装 Chrome。

在 macOS 上运行 `npm run album` 可生成四首 M4A。需要 Chrome、FFmpeg、ffprobe 及 AudioToolbox 的 AAC 编码器。原声母带和封面在 `checks/` 中生成，完成品在 `dist/` 中。
