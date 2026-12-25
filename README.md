# Rainwood · 雨栖林

**[进入动态雨林 · Open Rainwood →](https://lunat1c0215.github.io/Rainwood/)**

点击岸边的灯切换昼夜，点击楼顶左、右两根钢筋减小或增大雨量。若没有声音，轻触画面即可开启环境音。

**[探索原版塔楼 →](https://lunat1c0215.github.io/Rainwood/tower.html)**

## 本地开发

安装 Node.js 22 和 Chrome，在仓库根目录运行：

```sh
npm ci
npm run build
npm test
```

- 修改 `src/ruins`（废墟小铺）、`src/tower`（原版塔楼）或共用模板 `src/page.html` 后重新构建。音频位于 `assets/audio`。
- 双击 `dist/Rainwood.html` 或 `dist/Tower.html` 即可离线打开。测试使用本机 Chrome 检查网页和离线入口。
- GitHub Pages 从 main 分支根目录发布。提交源码时一并提交更新的 `index.html`、`tower.html` 和 `assets/web/scene.js`。

## 素材

场景使用 Three.js，许可见 [THIRD-PARTY.txt](THIRD-PARTY.txt)。环境音剪辑自自然的聲音《雷聲和降雨》《花園在春天》《篝火在森林》。本仓库不另行授予录音再分发权。