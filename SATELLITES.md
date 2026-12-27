# 卫星、小天体与系外行星

## 怎样看这些画面

本组 27 个天体模型的图像均由 `js/moons.js` 在浏览器内生成。程序以名称生成固定随机序列，合成高低起伏的底纹，再加入冰裂带、撞击坑、气流条纹等细节。投影时改变经度偏移来表现自转，用表面法线与光源方向估算明暗。彗星、小行星和火星的两颗卫星采用不规则轮廓近似。彗星的离子尾背向光源，尘埃尾的弯曲幅度用于区分两种尾巴。

这些画面是科普插图。星球的地貌、云带、颜色和明暗经过设计，屏幕上的轨道、大小与动画速度不能用于天文测量。彗星与小行星代表一类天体。系外行星的地表细节为艺术设想，图中画出海洋、云层或冰盖，并不代表这些特征已通过观测确认。宜居带指在合适的大气等条件下，行星表面可能存在液态水的区域，不能单独证明有生命。

## 数据如何核对

图鉴中的时间以地球日、小时或年表示。天体半径与周期按阅读需要取近似值。参考资料可通过各条数据的 `source` 字段逐一查看，所有图像和文字均可离线显示。下列链接供核对原始观测和扩展阅读。

### 太阳系

卫星平均半径采用 [NASA/JPL 卫星物理参数表](https://ssd.jpl.nasa.gov/sats/phys_par/)。公转周期参考 [JPL 卫星平均轨道要素表](https://ssd.jpl.nasa.gov/sats/elem/) 与 NASA 各天体档案。火卫二的周期按 1.2625 天乘 24 换算为 30.3 小时。

| 天体 | NASA 资料与观测依据 |
| --- | --- |
| 木卫一、二、三、四 | [火山与潮汐](https://science.nasa.gov/jupiter/jupiter-moons/io/facts/)、[木卫二的冰壳](https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/)、[木卫三的磁场](https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/)、[木卫四的撞击史](https://science.nasa.gov/jupiter/jupiter-moons/callisto/facts/)与[瓦尔哈拉盆地](https://science.nasa.gov/photojournal/global-color-variations-on-callisto/) |
| 土卫六、土卫二 | [土卫六的甲烷循环](https://science.nasa.gov/saturn/moons/titan/facts/)、[土卫二的喷流](https://science.nasa.gov/saturn/moons/enceladus/) |
| 海卫一、天卫五 | [海卫一的逆行轨道](https://science.nasa.gov/neptune/moons/triton/)、[天卫五的冕状地形](https://science.nasa.gov/uranus/moons/miranda/) |
| 火卫一、火卫二 | [火卫一的撞击坑](https://science.nasa.gov/mars/moons/phobos/)、[火卫二的尘土层](https://science.nasa.gov/mars/moons/deimos/) |
| 冥王星、卡戎 | [冥王星](https://science.nasa.gov/dwarf-planets/pluto/facts/)、[斯普特尼克平原](https://science.nasa.gov/blogs/science-news/2026/08/05/nasas-new-horizons-finds-evidence-of-recent-liquid-on-plutos-surface/)、[卡戎与双向潮汐锁定](https://science.nasa.gov/dwarf-planets/pluto/moons/charon/) |
| 谷神星、彗星、小行星 | [谷神星](https://science.nasa.gov/dwarf-planets/ceres/facts/)、[奥卡托撞击坑的亮斑](https://science.nasa.gov/svs/bright-spots/)、[彗星的双尾](https://science.nasa.gov/solar-system/comets/facts/)、[小行星的分类与分布](https://science.nasa.gov/solar-system/asteroids/facts/) |

### 太阳系以外

TRAPPIST-1 的恒星尺寸、七颗行星的相对位置和大气研究进展依据 [NASA 韦伯望远镜观测综述](https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-is-webb-revealing-about-the-trappist-1-system/)。相关研究对 [b 的昼侧温度](https://science.nasa.gov/universe/exoplanets/webb-measures-the-temperature-of-a-trappist-1-exoplanet/)和 [c 的二氧化碳大气](https://science.nasa.gov/missions/webb/webb-rules-out-thick-carbon-dioxide-atmosphere-for-rocky-exoplanet/)给出了进一步限制。

七颗行星的轨道与半径分别查自 NASA 的行星档案 [b](https://science.nasa.gov/exoplanet-catalog/trappist-1-b/)、[c](https://science.nasa.gov/exoplanet-catalog/trappist-1-c/)、[d](https://science.nasa.gov/exoplanet-catalog/trappist-1-d/)、[e](https://science.nasa.gov/exoplanet-catalog/trappist-1-e/)、[f](https://science.nasa.gov/exoplanet-catalog/trappist-1-f/)、[g](https://science.nasa.gov/exoplanet-catalog/trappist-1-g/) 和 [h](https://science.nasa.gov/exoplanet-catalog/trappist-1-h/)。

其他系外行星可对照 [比邻星 b](https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/)、[开普勒-16 b](https://science.nasa.gov/exoplanet-catalog/kepler-16b/)、[WASP-12 b](https://science.nasa.gov/exoplanet-catalog/wasp-12-b/) 和 [HD 189733 b](https://science.nasa.gov/exoplanet-catalog/hd-189733-b/)。WASP-12 b 的拉长外形参考 [NASA 对潮汐形变的说明](https://science.nasa.gov/universe/exoplanets/wasp-12b-an-egg-shaped-planet/)。
