# 拾光胶卷

[在线使用拾光胶卷](https://yy27s.github.io/shiguang-film-diary/) · 无需登录。每位访客从示例开始，自己的胶卷只保存在使用的浏览器里。转发网址不会带上你的照片。

将一年的照片、配字、日期和地点串成一卷可以亲手拉开的胶片。下载仓库后，用 Chrome 或 Edge 打开 [年度胶卷.html](年度胶卷.html)，即可离线使用。

![拉开胶卷的交互演示](拉开胶卷演示.gif)

## 使用

- 按住片头向右拉，或点「自动滑动」展开并循环播放。默认中速每 6 秒移动一格，橙色播放键可切换为逐张放映。
- 点「换胶卷」选择型号，按住对比键看原片。收录 568 款胶片和即时相纸，包含经典旧款。色彩、颗粒和特效均为模拟。
- 点「制作胶卷」导入自己的照片。内容保存在当前浏览器中，导出独立 HTML 可离线留存。导出的文件包含未调色的照片副本，请妥善保管。

![用同一张照片比较胶卷效果](换胶卷预览.jpg)

## 开发

源码与 Spec Kit 文档位于 [spec-kit-demo](spec-kit-demo/)。在仓库根目录执行 `node spec-kit-demo/build.cjs` 可重新生成离线文件与内容相同的 `index.html`。构建只需 Node.js。GitHub Pages 从 `main` 分支根目录发布。请勿将个人导出的胶卷放进公开仓库。

[详细使用说明和测试](spec-kit-demo/README.md) · [胶卷目录及出处](spec-kit-demo/胶卷目录.md) · [示例照片来源](spec-kit-demo/assets/sample.json) · [功能规格](spec-kit-demo/specs/001-annual-film/spec.md)
