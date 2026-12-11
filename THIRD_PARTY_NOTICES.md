# 第三方组件与许可

## papercraft

- 来源：<https://github.com/xikhar/papercraft>
- 版本：0.7.0
- 许可：MIT License
- 版权：Copyright (c) 2026 Shikhar
- 使用范围：`lib/`、`harness.js` 以及本项目中的纸片渲染方法

完整许可文本见 [LICENSE-papercraft](LICENSE-papercraft)。

## Three.js

- 来源：<https://github.com/mrdoob/three.js>
- 许可：MIT License
- 版权：Copyright 2010-2026 Three.js Authors
- 使用范围：`vendor/three.module.js`、`vendor/three.core.js`

```
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

## 制作脚本（tools/，可选）

`tools/` 下的渲染脚本为制作时自用，依赖 Playwright、Chrome、NumPy 与 ffmpeg-static / ffprobe-static；这些依赖不随仓库分发。使用前请自行安装并遵守各自许可。
