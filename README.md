# X5 Contour Bench

**仅供脱离车辆、独立供电的 iDrive 7 MGU 与仪表硬件台架。请勿用于车辆。** 全屏主题可能导致仪表黑屏、遮挡告警，且上游可能在无车辆信号时显示模拟数据。本应用无法自动识别台架和车辆。

本分支按 [Bimmer Lab Cluster Themes 0.19.11](https://github.com/bimmer-lab/apps/tree/bfecc14c23053159a461fe39f8977fa9686d66bf/apps/cluster_themes) 的 MGU Store 分支格式组织。应用 ID 为 `x5sim`，使用原版 cluster-render。MGU Store 从本分支读取 mgu-repo.json 并在台架主机上构建，仓库不含 BMW SDK。

十一套布局与选择缩略图已内置，包括 Contour、Apex、Glacier、Meridian、Salon、Vector、Quartz、Corsa、Summit、Atlas 和 Virtual。手机地图窗口依赖单独的 Maps on cluster 服务和地图信号。预览里的街道与数值是示意数据。

首次启动默认 Off，关闭自动启动、模式联动和节日装饰。保留原版手动选择、驾驶模式分配、渲染和信号处理。开启模式联动后 Off 可能仅针对当前模式。不要同时运行其他全屏仪表应用。

## 0.1.7 仪表可视范围版

更新了前十套仪表及其选单缩略图。Virtual 保留原布局。请在 MGU Store 已添加的 `Lukeca12/x5-40i-contour` 仓库中刷新 `mgu-bench` 分支，确认 X5 Contour Bench 的版本为 0.1.7。

- 按仪表罩和顶部相机的估计范围布置主读数。车速、转速、挡位及可选读数沿用上游数据源，模拟模式下仍为示例数据。Vector 挡位移到地图下沿，Summit 没有固定的模拟指南针。
- 保留 BMW map、CarPlay map、Off。手机地图使用 1224 × 540 的托管区域，主题边缘会做渐隐，车标区域保持透明。BMW 地图使用原厂 1088 × 480 窗口。地图的颜色和路线取决于实际来源。关闭地图后中央显示驾驶模式和可用的媒体标题。
- 有地图和可用导航指令时，顶部显示转向卡。手机或车机未提供指令时不显示。卡片中的路名仅支持上游字库可显示的文字，中文路名会省略，地图本身不受影响。
- 保留每套主题的两个自定义读数。打开原厂底栏时，第二个读数改放在底栏上方靠右。
- 未接入报警灯。软件台架仅模拟信号、地图服务和渲染器。仪表罩遮挡、原厂警告可见性和实体硬件兼容性仍需在独立台架确认。

### 开发

渲染资源已经内置。桌面再生成使用 Python、Pillow、Playwright 和 /usr/bin/chromium。将 Google Fonts 的 Manrope、Exo 2、Barlow Condensed、Cormorant Garamond、Orbitron 正体可变字体分别放在同一目录，文件名为 manrope.ttf、exo2.ttf、barlowcondensed.ttf、cormorantgaramond.ttf、orbitron.ttf。

```sh
python3 tools/fit/build.py /path/to/fonts
```

可选的第二个参数为 1920 × 720 预览 PNG 的目录，文件名与主题名一致。省略此参数时保留已提交的选单缩略图。预览画面仅用于选单。仪表通过独立的纹理、动态字形、指针、灯带和导航卡渲染。

## 0.1.6 地图来源

中控进入 **Map → Map source**。十一套主题共用选择，重启后保留。旧版打开手机地图的设置会迁移到 CarPlay map，旧版关闭和新安装均为 Off。

- **BMW map** 使用 iDrive 的原厂仪表图层。先在 iDrive 的 Displays → Instrument cluster → Central display area 选择 Map view。应用只打开原厂区域，不能替车机启动导航、切换原厂页面或识别该区域的画面。原厂叠加信息也可能可见。
- **CarPlay map** 使用 Maps on cluster 的手机地图流。在该应用的 Show on 中选择 Cluster 或 Cluster and HUD，并连接 CarPlay。显示内容由当前投屏源提供，应用不强制切换手机或导航提供方。没有可用地图时显示无地图布局。
- **Off** 关闭主题地图窗口，不结束导航。Virtual 保留双表，中央恢复两个自定义读数。切换三种模式时 Virtual 不重建仪表图层。

BMW map 通过 [cluster-render 的隐藏托管协议](https://github.com/robertnisipeanu/idrive-apps/blob/main/native/cluster-render/PROTOCOL.md#hosting-from-layers) 暂时让手机地图让出原厂区域。请使用支持 host_layers 和 host_hide 的 Cluster renderer 及支持隐藏托管的 Maps on cluster。旧渲染器只在手机地图服务报告 off 或 unsupported 时开放原厂窗口，否则需更新渲染器。BMW 的原厂地图位置固定，Virtual 可见区域为 900 × 480，CarPlay 窗口为 900 × 510。

软件台架检查覆盖地图选择菜单、读数、图层和窗口切换。台架模拟托管协议，不验证真实 BMW 或 CarPlay 画面。仅供独立硬件台架。

## 0.1.5 Virtual

参照 [Audi Anjou 导航章节的 Q5 双表照片](https://blogue.audianjou.com/en/audi-virtual-cockpit/)。双表位置固定，左转速、右车速。沿用现有地图服务，900 × 510 地图窗口两侧由圆表收边，中央下方保留车标空间。未收到地图时，中央显示两个已选读数。参考文章没有同款关地图画面，这一状态是适配方案。地图内容由外部服务提供，未接入奥迪 MMI 和卫星图服务。

左表油量条固定，两个可选读数分别位于左表与顶部。桌面运行 node tools/virtual.js 可再生成表盘和布局，依赖与导航装饰相同。单位和指针共用刻度。仅在软件台架检查，模型会对表盘图层边角和底栏给出可见性警告，实际裁切和告警可见性未经硬件确认。

## 0.1.4 导航装饰

十套主题在收到地图时显示各自的边框、上沿和下沿。Atlas 沿用原来的两侧信息面板。所有新增装饰均在 1224 × 540 的地图窗口外，地图关闭时隐藏。Apex、Vector、Quartz、Meridian 的导航读数移至深色侧栏，两个自定义位置沿用已保存的选择。

旧版装饰使用 Node 和 `@resvg/resvg-js@2.6.2` 生成。`tools/map-trim.js` 会跳过 0.1.7 的新布局。

## 0.1.3 自定义读数

打开 **Readouts**，用触屏或旋钮选择主题，选中位置 1 或 2，再从右侧分类中选择数据。默认位置 1 显示油量，位置 2 显示续航。选项即时保存到应用数据目录的 slots.json，**Reset slots** 只恢复当前所选主题。导航开关前后共用选择，主车速和主挡位保持原位。

| 主题 | 位置 1 | 位置 2 |
| --- | --- | --- |
| Apex、Atlas、Contour、Corsa、Salon、Summit、Vector | 左下 | 右下 |
| Virtual | 左表 | 顶部 |
| Glacier | 右卡片左下 | 右卡片上方 |
| Meridian | 右侧，导航时在左下 | 左侧，导航时在右下 |
| Quartz | 右表下方，导航时在左下 | 右表内，导航时在右下 |

共 28 项可选，包括机油温度、增压压力、轮胎压力、功率和挡位。能读取的信号取决于硬件与数据源，无读数时显示 `--`。部分数据没有对应的条形图，选中时只看数值即可。若开启原版 Smart Temps，高温读数可能临时替代所选数据。中控主题缩略图只展示默认布局。

完成模拟器构建后运行 `node bench/readouts-test.js`，检查菜单操作、单位、文字宽度、独立保存和重载。

## 0.1.2 导航与仪表

十套主题共用 1224 × 540 的地图窗口，按原始宽高比取完整 1088 × 480 画面。导航开启时，Apex、Meridian、Vector、Quartz 将中央读数移到两边。Atlas 保留中央下方的车标空间，Corsa 仅调整取景。侧表可能覆盖地图边缘，手机端的地图缩放不变。实时车标由导航源绘制。

台架上需要 [Maps on cluster](https://github.com/robertnisipeanu/idrive-apps/tree/main/apps/robertn_waze_cluster) 的 waze-on-cluster 0.14.5 或更新版本、cluster-render 0.8.2 或更新版本，以及兼容的 CarPlay 地图流。在 Map 页开启 **Show phone map in all themes**。开关默认关闭，沿用已有的 mapInTheme 设置。若地图未显示，请先确认 Maps on cluster 收到了手机导航画面。旧服务的固定位置模式无法保证同样的取景。

模拟器可按 bench/README.md 启用 fake-waze 和 BENCH_HOST_LAYERS=1。用 TEST_MAP=1 BENCH_PORT=8078 node smoke.js 检查十套布局、地图窗口、车标区域和退出。模拟导航使用合成街道，未连接真实 iPhone。

## 0.1.1 全屏布局

仪表端去掉主题铭牌，选单仍显示名称。时钟和外温移到底栏。十套主题使用上游 1920 × 720 布局，背景延伸至 y=660，底栏覆盖最后 60 像素，保留 x=1380 至 1459 的原厂挡位窗口。原版设置 “Leave BMW's bottom strip clear” 开启时仍显示 BMW 自己的底栏，默认关闭。

上游布局检查器提示底栏背景与安全带灯坐标重叠。上游 visible.js 说明该灯由 BMW 绘制在上层，未在 X5 上确认。仪表罩会遮住背景和透明素材的部分边角。

## 复核范围

使用 Bimmer Lab 电脑模拟器、Node 8.16.2 以及模拟输入测试了十套布局和退出。未在实体 MGU 上验证安装、原厂告警显示、导航、断线及故障恢复。模拟器显示成功不能证明实体仪表工作正常。

上游 kit 未改动。shared 的 icons.js 增加静态图形解码，page.js 更新地图文案和读数选单，sensors.js 增加挡位选项，main.js 仅更新主题标签。应用清单包含独立身份、主题选项和默认设置。上游许可见 LICENSE、kit/LICENSE 和 apps/x5sim/NOTICE。X5 素材说明见 X5-NOTICE，组合按 GPL-3.0-or-later 提供，见 COPYING。
