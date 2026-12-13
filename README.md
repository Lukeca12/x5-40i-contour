# X5 Contour · 主题资源

本分支只提供十套仪表设计、预览图、图形加载模块及本地素材检查。没有车机入口、车辆控制代码或 MGU Store 安装包。

设计包括 Atlas、Contour、Apex、Glacier、Meridian、Salon、Vector、Quartz、Corsa 和 Summit。预览中的导航地图与读数是示意数据。

## 兼容性

使用 [Bimmer Lab Cluster Themes 0.19.11](https://github.com/bimmer-lab/apps/tree/bfecc14c23053159a461fe39f8977fa9686d66bf/apps/cluster_themes) 原版的布局读取、几何检查、传感器定义和资源读取模块。icons.js 额外支持解压并检查 X5 图形的尺寸和像素数量。

在本目录运行 `node verify.js` 可检查十套布局、29 个图形资源和 20 张预览图。上游检查器提示部分图层矩形上角可能被仪表罩遮挡。实际遮挡范围、原厂告警可见性和仪表恢复均未验证。资源解码检查不能确认车辆行驶安全。

## 授权

组合按 GPL-3.0-or-later 提供，见 COPYING。上游许可与来源见 LICENSE、kit/LICENSE、NOTICE 及 X5-NOTICE。NOTICE 和 X5-NOTICE 为原项目的历史声明，其中提到的车机功能并不包含在本分支中。
