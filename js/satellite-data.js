// 科普文字根据 NASA 的天体档案整理。补充出处与近似数值的取法见 SATELLITES.md。
window.SatelliteData = {
  io: {
    name: '木卫一',
    en: 'Io',
    type: '火山卫星',
    bio: '木卫一上有数百座火山，是太阳系里火山活动最频繁的天体。木卫二和木卫三的引力让它的轨道略呈椭圆，木星的潮汐力反复揉捏岩石，热量便在内部积聚。',
    facts: [
      ['平均半径', '约 1,821 千米'],
      ['热量来源', '潮汐加热'],
    ],
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/io/facts/',
  },
  europa: {
    name: '木卫二',
    en: 'Europa',
    type: '冰壳卫星',
    bio: '木卫二的冰原上交错着长长的脊和条带，却几乎见不到高山。多项观测指向冰壳下的一片海洋，其中的水量可能达到地球全部海洋的两倍。',
    facts: [
      ['平均半径', '约 1,561 千米'],
      ['冰壳估计厚度', '15 至 25 千米'],
    ],
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/',
  },
  ganymede: {
    name: '木卫三',
    en: 'Ganymede',
    type: '冰岩卫星',
    bio: '太阳系最大的卫星比水星还宽，也有自己的磁场。哈勃望远镜观测到它两极的极光带来回摆动，摆动的幅度为冰下可能存在的咸水海洋提供了线索。',
    facts: [
      ['平均半径', '约 2,631 千米'],
      ['绕木星一圈', '约 7.16 天'],
    ],
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/',
  },
  callisto: {
    name: '木卫四',
    en: 'Callisto',
    type: '冰岩卫星',
    bio: '木卫四深色的地面上布满了明亮的撞击痕迹。仔细找找瓦尔哈拉盆地，围绕亮斑一圈圈散开的纹路像水面上的涟漪，实际上是撞击在冰壳上留下的裂缝。',
    facts: [
      ['平均半径', '约 2,410 千米'],
      ['绕木星一圈', '约 16.69 天'],
    ],
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/callisto/facts/',
  },
  titan: {
    name: '土卫六',
    en: 'Titan',
    type: '浓大气卫星',
    bio: '穿过土卫六橙黄色的浓雾，能看到河道、湖泊和大海。这里冷到水冰像岩石一样坚硬，甲烷却能凝结成云，落成雨滴，和乙烷一同在地表流动。',
    facts: [
      ['平均半径', '约 2,575 千米'],
      ['地表温度', '约 −179 °C'],
    ],
    source: 'https://science.nasa.gov/saturn/moons/titan/facts/',
  },
  enceladus: {
    name: '土卫二',
    en: 'Enceladus',
    type: '冰喷泉卫星',
    bio: '土卫二南极有几道被称作“虎纹”的裂缝，水汽和冰粒从中喷向太空。多数冰粒像雪一样落回地面，少数飞得足够远，补给了土星的 E 环。',
    facts: [
      ['平均半径', '约 252 千米'],
      ['喷流速度', '约 400 米／秒'],
    ],
    source: 'https://science.nasa.gov/saturn/moons/enceladus/',
  },
  triton: {
    name: '海卫一',
    en: 'Triton',
    type: '逆行卫星',
    bio: '海卫一绕海王星公转的方向与海王星自转方向相反。它可能曾是柯伊伯带的一员，后来被海王星捕获。旅行者二号飞过时，还看见了寒冷地表上的喷泉。',
    facts: [
      ['直径', '约 2,700 千米'],
      ['地表温度', '约 −235 °C'],
    ],
    source: 'https://science.nasa.gov/neptune/moons/triton/',
  },
  phobos: {
    name: '火卫一',
    en: 'Phobos',
    type: '火星内卫星',
    bio: '斯蒂克尼撞击坑在这颗小卫星上占了好大一块地方，制造它的撞击几乎震碎了火卫一。它还在慢慢靠近火星，将来可能撞上火星，或破碎成环。',
    facts: [
      ['平均半径', '约 11.1 千米'],
      ['每百年靠近火星', '约 1.8 米'],
    ],
    source: 'https://science.nasa.gov/mars/moons/phobos/',
  },
  deimos: {
    name: '火卫二',
    en: 'Deimos',
    type: '火星外卫星',
    bio: '火卫二比火卫一更小，表面却更平滑。撞击扬起的碎屑能挣脱这颗小卫星微弱的引力，在火星周围兜转后又落回火卫二，逐渐填平一些凹坑。',
    facts: [
      ['平均半径', '约 6.2 千米'],
      ['绕火星一圈', '约 30.3 小时'],
    ],
    source: 'https://science.nasa.gov/mars/moons/deimos/',
  },
  miranda: {
    name: '天卫五',
    en: 'Miranda',
    type: '冰岩卫星',
    bio: '天卫五的地表像一幅拼图。三处由山脊和谷地组成的冕状地形，与布满撞击坑的老地面截然分开。科学家还在研究这些界线分明的地貌是怎样形成的。',
    facts: [
      ['直径', '约 500 千米'],
      ['发现年份', '1948 年'],
    ],
    source: 'https://science.nasa.gov/uranus/moons/miranda/',
  },
  pluto: {
    name: '冥王星',
    en: 'Pluto',
    type: '矮行星',
    bio: '在冥王星表面找一找那颗浅色的“心”。心形区域里有一片辽阔的冰原，名叫斯普特尼克平原。2015 年，新视野号飞掠这里，拍下了它的近景。',
    facts: [
      ['赤道直径', '约 2,377 千米'],
      ['所在区域', '柯伊伯带'],
    ],
    source: 'https://science.nasa.gov/dwarf-planets/pluto/facts/',
  },
  charon: {
    name: '卡戎',
    en: 'Charon',
    type: '冥王星卫星',
    bio: '卡戎又叫冥卫一，直径约为冥王星的一半。两者彼此潮汐锁定，总是用同一面望着对方。站在冥王星朝向卡戎的那一面，卡戎几乎会停在天空的同一个位置。',
    facts: [
      ['直径', '约 1,214 千米'],
      ['绕冥王星一圈', '约 6.4 天'],
    ],
    source: 'https://science.nasa.gov/dwarf-planets/pluto/moons/charon/',
  },
  ceres: {
    name: '谷神星',
    en: 'Ceres',
    type: '矮行星',
    bio: '火星和木星之间的小行星带里，个头最大的是谷神星。它的奥卡托撞击坑里有几处耀眼的白斑，反射阳光的是富含盐的物质，可能来自地下的盐水。',
    facts: [
      ['自转周期', '约 9 小时'],
      ['绕太阳一圈', '约 4.6 年'],
    ],
    source: 'https://science.nasa.gov/dwarf-planets/ceres/facts/',
  },
  comet: {
    name: '彗星',
    en: 'Comet',
    type: '太阳系小天体',
    bio: '靠近太阳时，彗核中的冰受热升华，气体裹着尘埃形成朦胧的彗发。阳光和太阳风把物质推向背日的一侧，有时能分辨出两条尾巴，一条是尘埃尾，一条是离子尾。',
    facts: [
      ['彗核组成', '冰和尘埃等'],
      ['离子尾方向', '背向太阳'],
    ],
    source: 'https://science.nasa.gov/solar-system/comets/facts/',
  },
  asteroid: {
    name: '小行星',
    en: 'Asteroid',
    type: '太阳系小天体',
    bio: '大多数已知小行星在火星和木星之间绕太阳运行，也有一些和木星共用轨道。它们聚集在木星前方或后方的稳定区域，被称为特洛伊小行星。',
    facts: [
      ['主要分布', '主小行星带'],
      ['常见光谱类型', 'C、S、M 型'],
    ],
    source: 'https://science.nasa.gov/solar-system/asteroids/facts/',
  },
};
