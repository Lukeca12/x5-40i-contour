# X5 Contour Bench

**仅供脱离车辆、独立供电的 iDrive 7 MGU 与仪表硬件台架。请勿用于车辆。** 全屏主题可能导致仪表黑屏、遮挡告警，且上游可能在无车辆信号时显示模拟数据。本应用无法自动识别台架和车辆。

本分支按 [Bimmer Lab Cluster Themes 0.19.11](https://github.com/bimmer-lab/apps/tree/bfecc14c23053159a461fe39f8977fa9686d66bf/apps/cluster_themes) 的 MGU Store 分支格式组织。应用 ID 为 `x5sim`，使用原版 cluster-render。MGU Store 从本分支读取 mgu-repo.json 并在台架主机上构建，仓库不含 BMW SDK。

十套布局与选择缩略图已内置，包括 Contour、Apex、Glacier、Meridian、Salon、Vector、Quartz、Corsa、Summit 和 Atlas。地图窗口依赖单独的 Maps on cluster 服务和地图信号。预览里的街道与数值是示意数据。

首次启动默认 Off，关闭自动启动、模式联动和节日装饰。保留原版手动选择、驾驶模式分配、渲染和信号处理。开启模式联动后 Off 可能仅针对当前模式。不要同时运行其他全屏仪表应用。

## 复核范围

使用 Bimmer Lab 电脑模拟器、Node 8.16.2 以及模拟输入测试了十套布局和退出。未在实体 MGU 上验证安装、原厂告警显示、导航、断线及故障恢复。模拟器显示成功不能证明实体仪表工作正常。

上游 kit 未改动。shared 仅 icons.js 增加静态图形解码，main.js 仅更新主题标签。应用清单包含独立身份、主题选项和默认设置。上游许可见 LICENSE、kit/LICENSE 和 apps/x5sim/NOTICE。X5 素材说明见 X5-NOTICE，组合按 GPL-3.0-or-later 提供，见 COPYING。
