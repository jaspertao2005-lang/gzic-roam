# 华工漫游 · 广州国际校区

**[下载游戏 ZIP](https://github.com/jaspertao2005-lang/gzic-roam/archive/refs/heads/main.zip)　｜　[完整游玩指南](PLAY.md)　｜　[反馈问题](https://github.com/jaspertao2005-lang/gzic-roam/issues)**

![实时游戏画面，日落时从碧河上空望向图书馆](campus.jpg)

沿碧河划船看日落，骑车穿过红砖拱门，或从钟楼上空俯瞰校园。这是一个用 Three.js 制作的单人 3D 校园漫游游戏，场景取材于华南理工大学广州国际校区。

## 第一次玩

下载 ZIP 并完整解压。用电脑上的 Chrome 或 Edge 打开根目录 **index.html**，不需要安装游戏引擎、注册账号或联网。Windows 双显卡设备也可双击 **独显启动.cmd**，按 **F3** 查看实际使用的显卡。

For English, extract the ZIP and open **English.html** in Chrome or Edge. Some signs and prompts remain in Chinese. Press **G** for a guided flyover, **M** for the map and **/** for settings.

| 想做什么 | 从这里开始 |
| --- | --- |
| 复刻落日航拍 | **T** 选日落 → **Esc** → **G** 自动导览 → **P** 存图 |
| 自己逛校园 | **WASD** 移动，单击画面环视，**Esc** 释放鼠标，**M** 选目的地 |
| 切换玩法 | **1–4** 步行、跑步、骑车、驾车，**5–7** 自由飞行、喷气背包、喷气机，**8–9** 游泳、划船 |
| 换车或飞机 | **/** → 车库，选好后按 **V** 切换视角 |
| 探索室内 | **N** 到图书馆，**U** 搜建筑、店铺和楼层，**PageUp / PageDown** 换层 |
| 回到起点 | **R** 回碧河观景点 |

本项目由爱好者制作，与学校及游戏中出现的品牌无隶属或代言关系。地图和室内陈设经过艺术化处理。封面来自实时游戏，宣传片使用的离线镜头、个人实拍和配乐未随游戏分发。

## 开发与贡献

建议使用 Node.js 22 或 24 和 npm。浏览器需支持 WebGL 2。仓库已经包含打包后的贴图、植被和两个离线入口。

```sh
npm install
npm run build
npm run check
npm test
```

- `src/main.js` 是入口，`plan.js` 管理地图，`motion.js` 和 `interface.js` 处理移动与输入。模型、材质和室内空间也在 `src/`。
- 修改源码后用构建命令重新生成两个 HTML 和 Windows 启动脚本。无需手工修改生成文件。
- `check` 检查桥梁和地标，`test` 用本机 Chrome 测试两种语言的模式切换、车库和图书馆。使用 Edge 时将环境变量 `BROWSER_CHANNEL` 设为 `msedge`。
- 欢迎提交 Issue 或 PR。反馈卡顿时请附浏览器、显卡、画质档位和出现问题的位置。提交截图前请遮挡私人信息。

## 授权与致谢

原创代码使用 [MIT 许可证](LICENSE)。第三方依赖、素材和标识的说明见 [NOTICE](NOTICE.md)。
