# X5 Contour Lab 0.3.0 · 仅供本地模拟

本地移植基于 [Bimmer Lab Cluster Themes 0.19.11](https://github.com/bimmer-lab/apps/tree/bfecc14c23053159a461fe39f8977fa9686d66bf/apps/cluster_themes)。来自 X5 Contour 1.2.0 的九套视觉资源已转换成 schemaVersion 2 布局。未包含可用于安装的 SDK、车机包或发布目录。不要将 bench 生成的包部署到车辆。

![Salon 模拟画面](captures/salon.png)

## 十套样式

![Atlas 模拟画面](captures/atlas.png)

新增 Atlas 全景导航。上方显示续航和媒体标题，左侧显示剩余油量，下方显示转速、挡位、驾驶模式、时间、温度和车速。当前数据源没有平均油耗和独立路名字段，路名由地图提供。

模拟器中选择 Atlas 后，可在地图设置中打开 mapInTheme。默认关闭，未连接地图时背景为空。模拟器通过 fake-waze 测试地图窗口开关，不提供实际导航画面。design/atlas-preview.js 只为预览合成示意街区和路线，不接入实时定位。

design/car.svg 是独立绘制的车头插画。design/build.js 绘制表盘和背景，design/generate.js 生成仪表资源与布局。原有九套主题在地图进入时，通过上游 mapUp 开关移除中央插画，地图离开后再恢复。切换会触发布局重建，不能据此保证实车无闪烁。未接地图时各主题均为 8 层，模拟最大像素内存占用 14.24 MiB。详见 test-results.txt。

captures/ 包含每款的模拟图。gallery.html 由 design/gallery.js 将全尺寸模拟图打包为单文件，浏览器可离线对比。旧目录 X5-source 和 import-x5.js 仅供历史设计参考，运行旧版导入器会覆盖新版布局。设计字体为 Barlow Semi Condensed，详见 design/OFL.txt。

## 代码范围

- shared/hud.js、page.js、screen.js、vehicle_state.js、layouts.js、cluster_render_client.js、waze.js 及 kit 沿用上游。shared/icons.js 增加了 X5 静态面板解码。上游原文件对应哈希在 upstream.sha256。
- apps/x5bench/main.js 只在模拟器 IPC 和 bench 套接字下启动。应用 ID 与已发布产品隔离。默认关闭自动启动、按模式切换和地图，主题默认为 Off。上游不含旧应用的 10 秒试用功能。
- 车速、挡位、转速、时钟、气温、燃油百分比和续航使用上游格式化与绘制组件。原厂底栏从 y=646 起留空，Atlas 的地图窗口为 1920×486，其余为 1920×646。预览图是模拟信号下的图层合成，进度条和圆弧以软件近似。地图视频、实车车速、挡位、警告灯、辅助系统、相机缺口和驾驶位遮挡均未验证。
- 原版状态保护在从未收到车辆状态时不会阻止绘制。模拟点火测试只覆盖脚本给定的状态序列。上游模拟器没有真实 SOME/IP，TASU 请求会报告模拟器警告，不能据此认定真实数据可用。上缘装饰层的矩形边界存在表罩遮挡提示。
- 旧版 1.2.0 有仪表黑屏和辅助系统受限的故障报告。没有故障发生时的日志，无法判定原因。模拟器中初次改版出现的图层上限问题无法解释原故障。不要重装旧版复现。

## 复查

用 Python 3.12 和现代 Node 运行模拟器。可通过 BENCH_NODE 指定仅用于受测应用的 Node 8.16.2 路径。第一终端执行 ./simulate.sh，等模拟器启动后在第二终端执行 TEST_MAP=1 node check.js。模拟器仅监听本机 8096 端口。脚本会模拟车况并切换主题，结束时选择 Off。用 Ctrl+C 停止模拟器。

如需重新生成主题素材和布局，请在仓库根目录依次执行以下命令。

```sh
npm ci --prefix X5-source/tools
node design/generate.js
node design/gallery.js
```

预览文件已随源码提供。安装上述 npm 依赖并启动模拟器后，运行 node check.js --capture 可重新生成 captures 下的近似预览，确认后将其中的 JSON 复制至 apps/x5bench/hud/previews。

## 授权

Bimmer Lab 原代码沿用 MIT，见 LICENSE 和 apps/x5bench/NOTICE。原版 X5 Contour 的主题素材源自 ALMSTRA/idv7lol，保留 GPL-3.0-or-later，见 COPYING 和 X5-NOTICE。组合版本按 GPL-3.0-or-later 提供，上游文件保留各自许可。
