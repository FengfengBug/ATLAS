# ATLAS 地球原型本地底图资产

| 文件 | 来源 | 许可 | 用途 |
| --- | --- | --- | --- |
| `natural-earth-land-110m.json` | [Natural Earth 1:110m Land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson)（`nvkelso/natural-earth-vector`，下载于 2026-12-23） | Public Domain | ATLAS 首页 MapLibre `globe` 原型的离线陆地轮廓基线；不含任何事件、城市点、坐标或实时数据 |

说明：

- 该文件只提供陆地/海岸线几何，是公开领域的基础地理参考，不代表 ATLAS 的业务数据图层。
- 原型阶段不请求 OpenFreeMap/OSM 瓦片，避免在无网络或测试环境中出现空白画布；后续 Task 3.3 接入真实瓦片与署名时再替换/叠加。
- 不在客户端伪造事件点或坐标；镜头视角预设仅表示地图相机位置，不表示真实数据分布。
