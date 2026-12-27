'use strict';
// 数据来自 NASA Exoplanet Catalog。画面为艺术想象，颜色及表面细节不代表实测地貌。
window.Exoplanets = {
  trappist: {
    name: 'TRAPPIST-1',
    en: 'TRAPPIST-1',
    type: '超冷红矮星',
    bio: '这颗红矮星比木星大不了多少，身边却挤着七颗大小与地球相近的岩质行星。小恒星也有个好处，行星从它面前经过时，挡住的光占比更大，更容易被发现。',
    facts: [
      ['距地球', '约 40 光年'],
      ['半径', '约为太阳的 12%'],
    ],
    source:
      'https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-is-webb-revealing-about-the-trappist-1-system/',
  },
  trapb: {
    name: 'TRAPPIST-1 b',
    en: 'TRAPPIST-1 b',
    type: '岩质行星',
    bio: '最靠近红矮星的这颗行星，一年只有一天半。韦布望远镜比较了它躲到恒星背后前后的红外亮度，推算出白昼一侧的温度约为 500 开尔文。岩面的颜色是想象的。',
    facts: [
      ['公转周期', '约 1.5 天'],
      ['半径', '约为地球的 1.12 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-b/',
  },
  trapc: {
    name: 'TRAPPIST-1 c',
    en: 'TRAPPIST-1 c',
    type: '岩质行星',
    bio: '它和金星从各自的恒星那里接收到的辐射相近。两者的大气也会相似吗？韦布的观测排除了金星那样厚重的二氧化碳大气，至于地面的模样，仍需靠想象描绘。',
    facts: [
      ['公转周期', '约 2.4 天'],
      ['半径', '约为地球的 1.10 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-c/',
  },
  trapd: {
    name: 'TRAPPIST-1 d',
    en: 'TRAPPIST-1 d',
    type: '岩质行星',
    bio: '从恒星向外数到第三颗，它在宜居带的内侧，质量还不到地球的四成。观测已经排除了厚厚的氢气大气，图中浅色的地带只是对它表面的一种想象。',
    facts: [
      ['公转周期', '约 4 天'],
      ['半径', '约为地球的 0.79 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-d/',
  },
  trape: {
    name: 'TRAPPIST-1 e',
    en: 'TRAPPIST-1 e',
    type: '宜居带岩质行星',
    bio: '这是七颗行星中由内向外第一颗进入宜居带的行星。只要大气等条件合适，表面就可能有液态水。画面中的蓝色来自想象，观测尚未证实这里有海洋。',
    facts: [
      ['公转周期', '约 6.1 天'],
      ['半径', '约为地球的 0.92 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-e/',
  },
  trapf: {
    name: 'TRAPPIST-1 f',
    en: 'TRAPPIST-1 f',
    type: '宜居带岩质行星',
    bio: '这颗宜居带行星的质量仅比地球大约 4%。当它绕完两圈，内侧的 e 行星恰好绕了约三圈。观察两颗行星反复相遇的节奏，至于表面是否有冰，仍是未知数。',
    facts: [
      ['公转周期', '约 9.2 天'],
      ['半径', '约为地球的 1.05 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-f/',
  },
  trapg: {
    name: 'TRAPPIST-1 g',
    en: 'TRAPPIST-1 g',
    type: '宜居带岩质行星',
    bio: '七颗行星中半径最大的这颗，位于宜居带靠外的一侧。同样是绕红矮星一圈，它要花上最内侧行星八倍多的时间。图中的云带只是一种可能的景象。',
    facts: [
      ['公转周期', '约 12.4 天'],
      ['半径', '约为地球的 1.13 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-g/',
  },
  traph: {
    name: 'TRAPPIST-1 h',
    en: 'TRAPPIST-1 h',
    type: '岩质行星',
    bio: '即使是已知最外侧的这颗行星，轨道也能装进水星轨道以内。红矮星比太阳暗得多，这里已经超出宜居带的外缘。覆盖地表的冰霜是画面设想。',
    facts: [
      ['公转周期', '约 18.8 天'],
      ['半径', '约为地球的 0.76 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-h/',
  },
  kepler16b: {
    name: '开普勒-16 b',
    en: 'Kepler-16 b',
    type: '环双星气态巨行星',
    bio: '如果从高空俯瞰这里的黄昏，你可能会见到两颗太阳先后落下。开普勒-16 b 沿一条大轨道绕两颗互相环绕的恒星运行。图中的云层和条纹来自想象。',
    facts: [
      ['公转周期', '约 228.8 天'],
      ['半径', '约为木星的 0.75 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/kepler-16b/',
  },
  wasp12b: {
    name: 'WASP-12 b',
    en: 'WASP-12 b',
    type: '热木星',
    bio: '这颗滚烫的气态巨行星几乎贴着恒星运行。朝向恒星的一面与背面的引力差大到足以把它拉成蛋形，部分气体还在流失。画面夸张了轮廓，方便观察。',
    facts: [
      ['公转周期', '约 1.1 天'],
      ['半径', '约为木星的 1.97 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/wasp-12-b/',
  },
  hd189: {
    name: 'HD 189733 b',
    en: 'HD 189733 b',
    type: '热木星',
    bio: '这颗深蓝色的行星绕恒星一圈只需要两天多。它的钴蓝色可能来自炽热大气中散射光线的玻璃微粒。观测给出了颜色线索，具体的云纹仍靠想象绘制。',
    facts: [
      ['公转周期', '约 2.2 天'],
      ['半径', '约为木星的 1.13 倍'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/hd-189733-b/',
  },
};
