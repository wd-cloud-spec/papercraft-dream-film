# 梦 / Dream · 纸片定格动画

一部 85 秒的**纸片定格动画短片**：两个朋友、一次消失，和一场走进雪里的寻找。

整个场景由代码实时搭建——纸板、印刷纹理、折痕、铰链、毛毡阴影、微距移轴镜头与程序化配乐，全部在浏览器里生成。没有一帧是实拍，也没有外部图片或音频素材。

[![短片预览](docs/poster.png)](preview.mp4)

▶ [观看 720p 预览（15 MB）](preview.mp4)

## 故事

一间纸片搭成的小屋，红狐狸和蓝耳朵的海兔是朋友。某天，海兔消失了，只留下一张撕下的画。狐狸推开门，走进风雪，在雪原上寻找——最后发现，朋友一直在画面之外的地方等他。

全片 85 秒，24fps，16:9，包含完整的表演、镜头调度和配乐。

## 技术亮点

- **全部由代码生成**：纸板底纹、印刷图案、裁切轮廓、毛毡质感都由 Canvas 2D 程序化绘制，没有贴图素材
- **纸片模型**：带厚度的卡片、真实的裁切边、铰链折起/展开，纸片之间不会互相穿插
- **纸片世界**：折页式房间、壁炉、地毯、窗、雪原、雪堆、飘雪与暴风雪，由同一套结构类型搭建
- **微距移轴镜头**：从景深和画面高度计算虚化，模拟俯拍微缩模型
- **PCSS 软阴影**：随接触距离变化的纸片阴影，阴影带世界色
- **程序化音乐与音效**：毛毡钢琴、木质厅堂混响、竖琴与铃；纸片翻动、脚步、风声全部实时合成
- **故事时钟**：表演、镜头、灯光和音乐都是固定时间轴上的纯函数，可逐帧重放
- **可切换画幅**：同一场景支持 16:9 / 9:16 / 1:1 等输出（`?size=` / `?aspect=`）

## 运行

项目是纯静态 ES Module，需要一个本地 HTTP 服务（不能直接双击 `index.html`）：

```bash
python -m http.server 8000
```

打开 <http://127.0.0.1:8000/>。

- 方向键 / WASD 行走，拖拽环视
- 点击画面可以把世界"折平"
- `?capture` 隐藏提示，`?still` 固定机位，`?size=1080x1920` 切换画幅

首次加载需要构建纸张纹理与场景，低端设备可能需要十几秒；请使用支持 WebGL2 的 Chrome / Edge。

## 目录结构

```text
.
├── index.html            # 入口与 import map
├── scene.js              # 短片本体：角色、场景、表演、镜头、配乐
├── harness.js            # papercraft 固定渲染骨架（渲染器/相机/灯光/镜头/行走）
├── lib/                  # papercraft 工具库（MIT，见 LICENSE-papercraft）
│   ├── paperkit-2d.js    # 纸张、裁切轮廓、印刷、2D 结构
│   ├── paperkit-3d.js    # 纸材质、卡片厚度、铰链、PCSS、微距后处理
│   ├── paper-motion.js   # 弹簧、风摆、固定步长、行走场
│   ├── paper-sound.js    # 程序化纸片音效
│   ├── paper-music.js    # 程序化毛毡钢琴与混响
│   └── paper-life.js     # 天气、飞鸟、烟、云影
├── vendor/               # Three.js r160+（MIT）
├── tools/                # 可选的渲染/检查脚本（Playwright + ffmpeg）
├── docs/poster.png       # 海报
└── preview.mp4           # 720p 预览
```

## 重新渲染（可选）

`tools/` 下保留了制作时用的脚本：

```bash
cd tools
npm install                 # ffmpeg-static / ffprobe-static
pip install playwright numpy
python -m playwright install chrome
python render_stills.py     # 抽关键帧
python render_video.py 24 85  # 逐帧渲染 + 离线音频
```

脚本会启动本地 HTTP 服务、驱动无头 Chrome 逐帧截图；渲染 85 秒 × 24fps 需要较长时间和足够磁盘空间。

## 制作说明

- 短片使用 [papercraft](https://github.com/xikhar/papercraft)（MIT）作为纸片渲染工具库；`lib/` 与 `harness.js` 来自该工具包，按 MIT 许可保留版权声明。
- `scene.js`、角色设计、分镜、表演、镜头与短片本身为原创。
- 本项目为个人 AI 辅助开发（vibe coding）作品；欢迎交流。

## 许可

- `lib/` 与 `harness.js`：MIT，Copyright (c) 2026 Shikhar，见 [LICENSE-papercraft](LICENSE-papercraft)。
- Three.js：MIT，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 短片与 `scene.js`：仅供学习交流，未经授权请勿商用或二次分发。
