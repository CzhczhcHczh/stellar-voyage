# 天体贴图与渲染说明

本项目中的球面地图由 [Solar System Scope（INOVE）](https://www.solarsystemscope.com/textures/) 制作，按 [Creative Commons 署名 4.0 国际许可协议（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/) 使用。转载或改编这些贴图时，请保留作者、原始出处、许可链接和修改说明。

## 使用的原始地图

| 天体 | Solar System Scope 原始文件 |
| --- | --- |
| 地球 | [日间地表](https://www.solarsystemscope.com/textures/download/2k_earth_daymap.jpg)、[夜间灯光](https://www.solarsystemscope.com/textures/download/2k_earth_nightmap.jpg)、[云层](https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg) |
| 月球 | [月面](https://www.solarsystemscope.com/textures/download/2k_moon.jpg) |
| 太阳 | [光球](https://www.solarsystemscope.com/textures/download/2k_sun.jpg) |
| 水星、金星、火星 | [水星](https://www.solarsystemscope.com/textures/download/2k_mercury.jpg)、[金星大气](https://www.solarsystemscope.com/textures/download/2k_venus_atmosphere.jpg)、[火星](https://www.solarsystemscope.com/textures/download/2k_mars.jpg) |
| 木星、土星 | [木星](https://www.solarsystemscope.com/textures/download/2k_jupiter.jpg)、[土星](https://www.solarsystemscope.com/textures/download/2k_saturn.jpg) |
| 天王星、海王星 | [天王星](https://www.solarsystemscope.com/textures/download/2k_uranus.jpg)、[海王星](https://www.solarsystemscope.com/textures/download/2k_neptune.jpg) |

## 离线处理与显示

原始 JPEG 均为 2048 × 1024 的等距圆柱投影图。为了让双击网页的用户也能正常读取像素，文件 `assets/planets/textures.js` 将原始图像数据以 Base64 编码保存。运行时无需联网。

`js/planets.js` 在浏览器中按显示需要重采样地图，叠加云层与夜灯、调整色彩，计算球面经纬度、自转、明暗交界、海面高光和大气边缘。日冕与土星环由程序绘制。原贴图部分区域使用了艺术补全，显示的光照与云层为示意效果，不能用于推算实时天气或天象。
