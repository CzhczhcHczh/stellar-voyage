'use strict';
// 深空图鉴。所有条目指向对应的机构原文，资料中的物理量与屏幕绘图参数独立。
window.DeepData = {
  cosmos: {
    name: '可观测宇宙',
    en: 'Observable Universe',
    type: '观测范围',
    bio: '望得越远，看到的往往越古老。用光追溯宇宙的历史，最远能看到早期宇宙留下的微波余辉。地图把我们放在中央，只因为光正从四面八方抵达这里。',
    facts: [
      ['宇宙年龄', '约 138 亿年'],
      ['最古老的光', '宇宙微波背景'],
    ],
    source: 'https://science.nasa.gov/image-article/apod-2022-march-16-the-observable-universe/',
  },
  local: {
    name: '本星系群',
    en: 'Local Group',
    type: '星系群',
    bio: '把银河系缩成一个光点，周围还有许多受共同引力约束的邻居。仙女座星系是离我们最近的大型星系，更多成员却是恒星数量少得多的矮星系。',
    facts: [
      ['成员数量', '超过 50 个星系'],
      ['大型成员', '银河系、仙女座星系'],
    ],
    source: 'https://science.nasa.gov/universe/galaxies/',
  },
  virgo: {
    name: '室女座星系团',
    en: 'Virgo Cluster',
    type: '星系团',
    bio: '在室女座方向，约两千座星系聚成一团。靠近中心的 M87 拥有庞大的球状星团家族，其中一些可能曾绕着附近的矮星系运行，后来被 M87 的引力带走。',
    facts: [
      ['成员数量', '超过 2,000 个星系'],
      ['代表成员', 'M87'],
    ],
    source:
      'https://science.nasa.gov/missions/hubble/globular-clusters-tell-tale-of-star-formation-in-nearby-galaxy-metropolis/',
  },
  coma: {
    name: '后发座星系团',
    en: 'Coma Cluster',
    type: '星系团',
    bio: '天文学家能给一整团星系称重吗？只要测出成员星系移动的速度，就能估算维系它们需要多少引力。光看发亮的物质，总量却对不上，这正是暗物质留下的线索。',
    facts: [
      ['距地球', '约 3.3 亿光年'],
      ['成员数量', '超过 1,000 个星系'],
    ],
    source: 'https://science.nasa.gov/photojournal/coma-cluster-of-galaxies/',
  },
  fornax: {
    name: '天炉座星系团',
    en: 'Fornax Cluster',
    type: '星系团',
    bio: '星系团的边界并不清晰。沿着天炉座方向望去，几十座大星系和许多矮星系受引力聚在一起。这里既有轮廓圆滑的巨型椭圆星系，也有旋臂分明的棒旋星系。',
    facts: [
      ['中心距地球', '约 6,500 万光年'],
      ['中心星系', 'NGC 1399'],
    ],
    source: 'https://www.eso.org/public/news/eso1612/',
  },
  laniakea: {
    name: '拉尼亚凯亚超星系团',
    en: 'Laniakea Supercluster',
    type: '超星系团',
    bio: '给星系画出运动方向，就能看出它们向哪里汇聚。研究者像划分河流的集水区一样，用这些运动划出拉尼亚凯亚的范围。银河系就住在这片区域的边缘。',
    facts: [
      ['估计跨度', '约 5 亿光年'],
      ['估计总质量', '约银河系的 10 万倍'],
    ],
    source:
      'https://science.nasa.gov/image-article/apod-2014-september-10-laniakea-our-home-supercluster-of-galaxies/',
  },
  web: {
    name: '宇宙网',
    en: 'Cosmic Web',
    type: '宇宙大尺度结构',
    bio: '把每座星系都换成一个小光点，远看就浮现出长丝与空洞。引力让物质在一些地方越聚越多，星系团沿着丝状结构分布，围出大片星系稀少的空间。',
    facts: [
      ['密集区', '纤维与星系墙'],
      ['稀疏区', '宇宙空洞'],
    ],
    source: 'https://science.nasa.gov/universe/galaxies/large-scale-structures/',
  },
  m87: {
    name: '室女座 A 星系',
    en: 'Messier 87',
    type: '巨椭圆星系',
    bio: '在 M87 柔和的星光中，有一束蓝色亮线从中心射出。那是由中心黑洞附近的活动驱动的喷流，里面的粒子几乎以光速前进。星系周围还散布着上万个球状星团。',
    facts: [
      ['距地球', '约 5,400 万光年'],
      ['球状星团', '约 1.5 万个'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-87/',
  },
  m84: {
    name: '室女座 M84',
    en: 'Messier 84',
    type: '椭圆星系',
    bio: '年老的恒星让 M84 看上去十分柔和，光谱却暴露出中心的高速运动。绕着黑洞旋转的物质一侧向我们靠近，另一侧远离，谱线便分别向蓝端和红端偏移。',
    facts: [
      ['距地球', '约 6,000 万光年'],
      ['视星等', '10.1 等'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-84/',
  },
  m49: {
    name: '室女座 M49',
    en: 'Messier 49',
    type: '巨椭圆星系',
    bio: '在望远镜里，M49 看上去像一团边缘模糊的光。它是本星系群以外最早被发现的椭圆星系，光团里藏着约两千亿颗恒星，周围还有近六千个球状星团。',
    facts: [
      ['距地球', '约 6,000 万光年'],
      ['恒星数量', '约 2,000 亿颗'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-49/',
  },
  ngc4874: {
    name: 'NGC 4874',
    en: 'NGC 4874',
    type: '巨椭圆星系',
    bio: '放大哈勃拍下的 NGC 4874，光晕里密密麻麻的小点会让人以为看见了单颗恒星。许多光点其实各自代表一整个球状星团，都在这座巨型星系的引力之下。',
    facts: [
      ['所在星系团', '后发座星系团'],
      ['球状星团', '超过 3 万个'],
    ],
    source: 'https://esahubble.org/images/potw1138a/',
  },
  ngc4889: {
    name: 'NGC 4889',
    en: 'NGC 4889',
    type: '巨椭圆星系',
    bio: '这个星系的中心藏着一颗极重却相当安静的黑洞。天文学家无法直接看到它，但周围恒星的运动速度透露了它的质量。物质供应减少后，黑洞附近也会暗下来。',
    facts: [
      ['所在星系团', '后发座星系团'],
      ['中心黑洞估计质量', '约 210 亿倍太阳质量'],
    ],
    source: 'https://esahubble.org/news/heic1602/',
  },
  ngc1399: {
    name: 'NGC 1399',
    en: 'NGC 1399',
    type: '巨椭圆星系',
    bio: '在天炉座星系团的近红外照片上，NGC 1399 的光从明亮的中央向外渐渐变淡。试着找找它周围不起眼的小点，那里散布着一大群遥远的球状星团。',
    facts: [
      ['所在星系团', '天炉座星系团'],
      ['周围天体', '球状星团'],
    ],
    source: 'https://www.eso.org/public/images/eso0949c/',
  },
  ngc1365: {
    name: 'NGC 1365',
    en: 'NGC 1365',
    type: '棒旋星系',
    bio: '为什么这种星系叫“棒旋星系”？沿着 NGC 1365 的旋臂往里看，两条长臂接在中央亮棒的两端。欧洲南方天文台用红外相机拍下了它清晰的轮廓。',
    facts: [
      ['距地球', '约 6,000 万光年'],
      ['所在星系团', '天炉座星系团'],
    ],
    source: 'https://www.eso.org/public/images/eso1038a/',
  },
  lmc: {
    name: '大麦哲伦云',
    en: 'Large Magellanic Cloud',
    type: '银河系卫星星系',
    bio: '从南半球仰望夜空，大麦哲伦云像一小片迟迟不散的薄云。它其实是银河系的一座卫星星系，其中一块特别明亮的区域就是恒星成批诞生的蜘蛛星云。',
    facts: [
      ['距地球', '约 16 万光年'],
      ['恒星形成区', '蜘蛛星云'],
    ],
    source:
      'https://science.nasa.gov/missions/hubble/hubble-studies-the-tarantula-nebulas-outskirts/',
  },
  smc: {
    name: '小麦哲伦云',
    en: 'Small Magellanic Cloud',
    type: '银河系卫星星系',
    bio: '小麦哲伦云里有一个年轻星团 NGC 346。新生恒星的辐射把周围的尘埃挤成弯曲的弧线，深色尘云和发光的星云里，还能找到这些恒星诞生时留下的物质。',
    facts: [
      ['距地球', '约 20 万光年'],
      ['所在方向', '杜鹃座'],
    ],
    source: 'https://science.nasa.gov/asset/hubble/hubble-spots-stellar-sculptors-in-ngc-346/',
  },
  sgr: {
    name: '人马座 A*',
    en: 'Sagittarius A*',
    type: '超大质量黑洞',
    bio: '银河系中心有些恒星正绕着看不见的重物飞奔。后来，天文学家把地球各地的射电望远镜连在一起，拍到了发光气体围出的暗影，让这个引力中心显出了轮廓。',
    facts: [
      ['估计质量', '约 400 万倍太阳质量'],
      ['距地球', '约 2.7 万光年'],
    ],
    source: 'https://www.eso.org/public/news/eso2208-eht-mw/',
  },
  m87bh: {
    name: 'M87*',
    en: 'Messier 87*',
    type: '超大质量黑洞',
    bio: '人类公布的第一张黑洞照片，主角就是 M87*。照片中明亮的环来自黑洞附近的发光物质，强引力改变了光走过的路径，中央的暗区则勾勒出黑洞的阴影。',
    facts: [
      ['估计质量', '约 65 亿倍太阳质量'],
      ['首张图像发布', '2019 年'],
    ],
    source: 'https://www.eso.org/public/news/eso1907/',
  },
  cygx1: {
    name: '天鹅座 X-1',
    en: 'Cygnus X-1',
    type: '恒星级黑洞双星',
    bio: '这对天体里，明亮的蓝色大质量恒星为黑洞提供物质。气体绕着黑洞旋转、变热，形成能发出 X 射线的吸积盘。部分物质还会沿着高速喷流离开这里。',
    facts: [
      ['系统类型', 'X 射线双星'],
      ['伴星', '蓝色大质量恒星'],
    ],
    source: 'https://chandra.harvard.edu/photo/2011/cygx1/',
  },
  imblack: {
    name: 'HLX-1',
    en: 'ESO 243-49 HLX-1',
    type: '中等质量黑洞候选体',
    bio: '在星系 ESO 243-49 的盘面上方，一处明亮的 X 射线源引起了注意。它可能是一颗中等质量黑洞，原本待在另一座较小的星系里，后来那座星系被引力撕散了。',
    facts: [
      ['候选质量估计', '约 2 万倍太阳质量'],
      ['宿主星系距离', '约 2.9 亿光年'],
    ],
    source: 'https://science.nasa.gov/asset/hubble/black-hole-eso-243-49-hlx-1/',
  },
  m31bh: {
    name: '仙女座星系中心黑洞',
    en: 'M31*',
    type: '超大质量黑洞',
    bio: '在仙女座星系的中心，一片神秘的蓝光曾让人以为那里只有一颗极亮的恒星。哈勃望远镜的光谱却揭示出一整盘年轻蓝星，它们正绕着同一颗黑洞运行。',
    facts: [
      ['估计质量', '约 1.4 亿倍太阳质量'],
      ['蓝星盘成员', '超过 400 颗恒星'],
    ],
    source:
      'https://science.nasa.gov/missions/hubble/hubble-finds-mysterious-disk-of-blue-stars-around-black-hole/',
  },
  crab: {
    name: '蟹状星云',
    en: 'Crab Nebula',
    type: '超新星遗迹',
    bio: '公元 1054 年，中国天文学家记录了一颗白天也能看见的“客星”。沿着当年的方向望去，如今能找到爆发后不断扩散的气体。星云中心仍有一颗飞快自转的中子星。',
    facts: [
      ['梅西耶编号', 'M1'],
      ['距地球', '约 6,500 光年'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/',
  },
  pulsar: {
    name: '蟹状星云脉冲星',
    en: 'Crab Pulsar',
    type: '中子星',
    bio: '在蟹状星云正中央，一颗只有小城镇那么大的中子星，质量却和太阳相当。只用一秒，它就能绕自身转约三十圈。周围绵延数光年的星云和它都来自同一次爆发。',
    facts: [
      ['自转频率', '约每秒 30 圈'],
      ['超新星见于', '公元 1054 年'],
    ],
    source: 'https://science.nasa.gov/missions/hubble/the-crab-nebula/',
  },
  orion: {
    name: '猎户座大星云',
    en: 'Orion Nebula',
    type: '恒星形成区',
    bio: '在远离城市灯光的夜晚，仅凭肉眼也能看见这团朦胧的光。望远镜能分辨出中央几颗亮星排成的梯形，甚至能看到一些年轻恒星周围尚未散去的物质盘。',
    facts: [
      ['梅西耶编号', 'M42'],
      ['中心星团', '猎户座四边形星团'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42/',
  },
  eagle: {
    name: '鹰状星云',
    en: 'Eagle Nebula',
    type: '发射星云与疏散星团',
    bio: '著名的“创生之柱”就在这里。可见光照片中，浓密的尘埃把新生恒星藏在柱子里。换用红外光观察，部分尘埃变得透明，原来被遮住的星光便显现出来。',
    facts: [
      ['梅西耶编号', 'M16'],
      ['疏散星团', 'NGC 6611'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-16/',
  },
  ring: {
    name: '环状星云',
    en: 'Ring Nebula',
    type: '行星状星云',
    bio: '这个光环是一颗类似太阳的恒星走到生命晚期留下的气体。它的立体形状比照片复杂得多，中心有一团形似橄榄球的气体，而我们恰好从它的一端望进去。',
    facts: [
      ['梅西耶编号', 'M57'],
      ['所在方向', '天琴座'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-57/',
  },
  pleiades: {
    name: '昴星团',
    en: 'Pleiades',
    type: '疏散星团',
    bio: '虽然常被称为“七姐妹”，昴星团里的恒星却超过一千颗。最亮的几颗格外抢眼，掩盖了许多暗淡的同伴。这些恒星聚在一起，彼此间只有较松散的引力联系。',
    facts: [
      ['梅西耶编号', 'M45'],
      ['距地球', '约 445 光年'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-45/',
  },
  sirius: {
    name: '天狼星',
    en: 'Sirius A',
    type: '双星系统主星',
    bio: '夜空里最亮的恒星也有一位暗淡的伙伴。哈勃望远镜拍这对双星时，让天狼星 A 故意曝光过度，才显出旁边那一点微光。两颗星绕共同的质心运行。',
    facts: [
      ['距地球', '约 8.6 光年'],
      ['双星轨道周期', '约 50 年'],
    ],
    source: 'https://science.nasa.gov/asset/hubble/the-dog-star-sirius-and-its-tiny-companion/',
  },
  siriusb: {
    name: '天狼星 B',
    en: 'Sirius B',
    type: '白矮星',
    bio: '把接近太阳的质量装进比地球还小的球体，就接近天狼星 B 的模样了。光挣脱它的引力时会损失能量，波长变长。天文学家测量这种红移，就能估算它的质量。',
    facts: [
      ['直径', '约 1.2 万千米'],
      ['质量', '约 1 倍太阳质量'],
    ],
    source:
      'https://science.nasa.gov/missions/hubble/astronomers-use-hubble-to-weigh-dog-stars-companion/',
  },
  betelgeuse: {
    name: '参宿四',
    en: 'Betelgeuse',
    type: '红超巨星',
    bio: '猎户座肩头这颗红星一度明显变暗。观测显示，它曾把一大团表层物质抛向太空，物质冷却后形成尘埃云，暂时挡住部分星光。这场变化被称为“大变暗”。',
    facts: [
      ['所在方向', '猎户座'],
      ['物质抛出年份', '2019 年'],
    ],
    source: 'https://science.nasa.gov/universe/what-is-betelgeuse-inside-the-strange-volatile-star/',
  },
  proxima: {
    name: '比邻星',
    en: 'Proxima Centauri',
    type: '红矮星',
    bio: '除太阳外，离地球最近的恒星竟然暗到肉眼看不见。观察这颗红矮星时，天文学家发现它周期性地向我们靠近、远离，速度仅相当于人走路的速度，背后有行星在牵引它。',
    facts: [
      ['距太阳系', '约 4.2 光年'],
      ['所在方向', '半人马座'],
    ],
    source: 'https://www.eso.org/public/news/eso1629/',
  },
  proximal: {
    name: '比邻星 b',
    en: 'Proxima Centauri b',
    type: '系外行星',
    bio: '在这颗行星上，一年只有约 11 个地球日。比邻星 b 的轨道紧贴一颗红矮星，它到母星的距离还不到日地平均距离的二十分之一，质量却与地球相近。',
    facts: [
      ['公转周期', '约 11.2 天'],
      ['轨道半长轴', '约 0.049 天文单位'],
    ],
    source: 'https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/',
  },
  tarantula: {
    name: '蜘蛛星云',
    en: 'Tarantula Nebula',
    type: '恒星形成区',
    bio: '在大麦哲伦云里，一群炽热的年轻恒星用辐射和恒星风吹出了巨大的空腔。周围最密实的气体和尘埃留成柱状，内部还有正在形成的恒星。这里也叫剑鱼座 30。',
    facts: [
      ['距地球', '约 16.1 万光年'],
      ['所在星系', '大麦哲伦云'],
    ],
    source: 'https://science.nasa.gov/missions/webb/a-cosmic-tarantula-caught-by-nasas-webb/',
  },
  ngc604: {
    name: 'NGC 604',
    en: 'NGC 604',
    type: '巨型恒星形成区',
    bio: '在三角座星系里，超过两百颗炽热的大质量恒星聚在一起，恒星风在周围的尘埃和气体间吹出空洞。用中红外光观察，温度较低的尘云也会亮起来。',
    facts: [
      ['发光气体跨度', '约 1,300 光年'],
      ['估计年龄', '约 350 万年'],
    ],
    source:
      'https://science.nasa.gov/missions/webb/peering-into-the-tendrils-of-ngc-604-with-nasas-webb/',
  },
  quasar: {
    name: '类星体 3C 273',
    en: '3C 273',
    type: '活动星系核',
    bio: '这点看似恒星的亮光，来自一座遥远星系的中心。物质绕着超大质量黑洞形成明亮的盘，还有一束喷流伸向星系之外。我们今天收到的光已在路上走了约二十五亿年。',
    facts: [
      ['光行时间', '约 25 亿年'],
      ['喷流长度', '约 20 万光年'],
    ],
    source:
      'https://science.nasa.gov/missions/hubble/nasas-hubble-gets-the-best-image-of-bright-quasar-3c-273/',
  },
  whirlpool: {
    name: '涡状星系',
    en: 'Whirlpool Galaxy',
    type: '旋涡星系',
    bio: '从地球望去，涡状星系几乎正面朝向我们。沿着旋臂看，可以找到正在形成的恒星。天文学家认为，它和伴星系 NGC 5195 的近距离相遇可能让旋臂更加突出。',
    facts: [
      ['梅西耶编号', 'M51'],
      ['距地球', '约 3,100 万光年'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/',
  },
  ngc5195: {
    name: 'NGC 5195',
    en: 'NGC 5195',
    type: '伴星系',
    bio: '涡状星系和它的小伙伴看起来像一个问号，NGC 5195 就是那个点。暗尘和年轻蓝色星团组成的潮汐桥横在它前面，透露出这个小星系其实位于涡状星系后方。',
    facts: [
      ['伴随对象', '涡状星系'],
      ['星系跨度', '约 2 万光年'],
    ],
    source:
      'https://science.nasa.gov/image-article/apod-2013-august-31-ngc-5195-the-dot-under-the-question-mark/',
  },
  m32: {
    name: '仙女座 M32',
    en: 'Messier 32',
    type: '致密椭圆星系',
    bio: '仙女座星系旁边一个不起眼的光斑，本身也是一座星系。哈勃望远镜分辨出了 M32 里的单颗恒星，越往外围，它们之间的间隔就越明显。',
    facts: [
      ['距地球', '约 250 万光年'],
      ['环绕对象', '仙女座星系'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-32/',
  },
  m110: {
    name: '仙女座 M110',
    en: 'Messier 110',
    type: '矮椭圆星系',
    bio: '椭圆星系常常以年老的恒星为主，M110 却让人看到另一面。天文学家在它的中心找到了年轻蓝星存在的证据，哈勃拍下的暗斑里还藏着气体和尘埃。',
    facts: [
      ['恒星数量', '约 100 亿颗'],
      ['球状星团', '至少 8 个'],
    ],
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-110/',
  },
  magnetar: {
    name: '磁星 SGR 1935+2154',
    en: 'SGR 1935+2154',
    type: '强磁场中子星',
    bio: '这颗中子星有极强的磁场。2020 年 4 月，望远镜在它的 X 射线暴发期间收到了极短的射电脉冲。这条来自银河系内部的线索表明，磁星能产生至少一部分快速射电暴。',
    facts: [
      ['所在方向', '狐狸座'],
      ['信号类型', 'X 射线与射电暴'],
    ],
    source:
      'https://www.nasa.gov/universe/nasa-missions-help-pinpoint-the-source-of-a-unique-x-ray-radio-burst/',
  },
  andromedastar: {
    name: '仙女座 V1 变星',
    en: 'Hubble Variable 1',
    type: '造父变星',
    bio: '一颗星怎样改变人们对宇宙大小的认识？哈勃根据 V1 变亮、变暗的周期推算出它本来的亮度，再与观测到的亮度比较，证明仙女座星系远在银河系之外。',
    facts: [
      ['变光周期', '约 31.4 天'],
      ['发现年份', '1923 年'],
    ],
    source:
      'https://science.nasa.gov/missions/hubble/hubble-views-the-star-that-changed-the-universe/',
  },
  r136: {
    name: 'R136 星团',
    en: 'R136',
    type: '年轻致密星团',
    bio: '蜘蛛星云内，短短几光年的范围就挤满了炽热的恒星。它们的大部分能量以紫外光辐射出来。借助哈勃望远镜的紫外观测，研究者一次就认出了九颗质量超过太阳百倍的恒星。',
    facts: [
      ['所在区域', '蜘蛛星云'],
      ['星团直径', '数光年'],
    ],
    source: 'https://esahubble.org/news/heic1605/',
  },
};
