# 素材制作说明

星系盘和深空背景使用 OpenAI 内置图像生成工具制作。下列五张图均用于艺术示意。星系盘以不同的旋转角度、尺度和倾斜度复用，不能据此辨认真实星系的具体结构。前景亮星、悬停光环、轨迹与飞行星芒由 Canvas 实时绘制。

## 星系盘

文件为 [assets/space/milky-way.png](assets/space/milky-way.png)。生成提示词如下。

> Use case: scientific-educational. Asset type: astronomy simulator additive texture. Generate a square 2048x2048 cinematic photorealistic visualization of one Milky Way barred spiral galaxy, seen exactly FACE ON from directly overhead, disk circular, core precisely centered. A dazzling white-gold central bulge with a short subtle bar, golden ochre dust lanes interleaved with high-contrast deep ink black branching shadows, sweeping graceful asymmetrical arms studded with millions of tiny silver-blue stars, ice blue, subtle periwinkle dust and a few tiny rose star forming knots. Gorgeous intricate cosmic filaments resolved at many scales, Hubble telescope high dynamic range and a realistic organic grain, majestic but scientifically believable. Whole isolated galaxy in a pure pitch black vacuum, outermost faint arms softly fade to pure black by 96% of image width with a 2% black margin on all sides, no clipping. No extra galaxies, no bright foreground stars, no flares or rays, no UI, no text, no border.

## 深空背景

文件为 [assets/space/sky.png](assets/space/sky.png)。生成提示词如下。

> Use case: photorealistic-natural. Asset type: full-bleed deep space backdrop plate for an interactive astronomy app, ultra-wide landscape 16:9, 2560x1440. A richly detailed yet very dark photographic deep-sky starfield as seen by an observatory, lots of small distant sharp stars with a wide range in size, subtly scattered across entire frame against very dark navy-black space. Very faint wisps of midnight sapphire and muted blue-black interstellar dust at upper left and lower right edges with tiny muted violet highlights and occasional clusters of powder-fine gold stars, a few scattered extremely distant miniature barely perceptible galaxies. Delicate natural gradients of cosmic clouds sweeping diagonally, a deep 3D feeling. Keep it subtle and restrained throughout, with a dark center and plenty of near-black negative space, as a background behind other luminous objects. No main subject, no large galaxy, no planets, no sun, no horizon, no lens flares, no text, no graphic elements or watermark.

## 宇宙网远景

文件为 [assets/space/web.png](assets/space/web.png)。使用 OpenAI 内置图像生成工具制作。相机运动时按景深叠加程序粒子和星系。以下是生成提示词。

> Use case: scientific-educational astrophysical visualization. Create one breathtaking widescreen 16:9 ultra-high-resolution 2560x1440 cinematic deep volume of the COSMIC WEB of dark matter and galaxies on the largest scales, based on cosmological supercomputer volume rendering. Black-blue vast dark space, photographically dimensional layers of incredibly intricate wispy long uneven branching filaments of countless tiny ice-blue and warm white particles connecting clusters of golden lights like glowing amber galaxy groups, creating enormous near-black voids. Sweeping across the right two thirds in perspective at an oblique angle from lower left foreground to upper right background. Several high contrast warm white-gold intersections at different depths at 60% 48%, 81% 28%, 37% 66% of canvas. Natural organic irregular filigree of luminous threadlike dark-matter halos against black. Preserve depth, clarity, sparsity, tasteful cinematic light bloom. Fine particles not thick strands. Scattered countless extremely tiny lights. The leftmost 22% much darker with only sparse fine particles for space for later overlay, no actual overlay. No dominant central object, no spiral galaxies visible, no Earth, no planets, no nebulae, no literal spiderweb, no geometric lines, no lens flare, no text, labels, watermark or typography. A single immersive image, edge-to-edge.

## 星系图集

文件为 [assets/space/galaxies.png](assets/space/galaxies.png)。使用 OpenAI 内置图像生成工具制作。通过 Canvas 按区域取样，并叠加旋转、形变和光晕。以下是生成提示词。

> Use case: scientific educational. Asset: square 2048x2048 atlas of four separate high-resolution photorealistic astronomy galaxy sprites on pure solid black. A precise invisible 2x2 grid of four equally sized cells with absolutely NO lines or separators or labels. Each cell contains one entire distinctive galaxy in pitch black space. Every object perfectly centered on the quarter point, isolated with wide pure black margins all around and softly fading to black within 82% of its cell. Top left center (25%,25%) is a tilted almost edge-on Andromeda Galaxy style spiral with warm tightly wound dust lanes, white gold core. Top right (75%,25%) is a spectacular face-on spiral similar to M51 with two very bright clearly defined curling blue swirly arms and a very small satellite at one arm. Bottom left (25%,75%) is a true glowing golden dusty giant elliptical galaxy like Messier 87 with a misty diffuse amber halo fading to pure black, tiny sharp energetic jet extending a little to the right. Bottom right (75%,75%) is a very irregular patchy blue-magenta Large Magellanic Cloud, no symmetry, asymmetric blue bar and many glowing clusters. High contrast detailed Hubble astrophotography. No other stars or objects around them, no labels, numerals, borders, dividers or writing.

## 星云与星团图集

文件为 [assets/space/nebulae.png](assets/space/nebulae.png)。使用 OpenAI 内置图像生成工具制作。通过 Canvas 取样，用于表现星云形态和色彩。以下是生成提示词。

> Use case: scientific educational. 2400x1600 landscape. A sprite sheet with exactly SIX beautiful completely different photorealistic nebulae for an astronomy visualization. Precisely aligned invisible 3 columns by 2 rows, six square cells of equal size. Each nebula is entirely INSIDE its own cell centered in the middle, glowing and isolated in pitch black vacuum with at least 8 percent pure black margins on all sides in each cell. No outlines, no frames, no gutters, no lines, NO TEXT, NO LABELS or diagrams. Fill cells with intricate high contrast Hubble-like filaments and breathtaking glowing multicolored gaseous clouds, dark dust and embedded tiny blue-white bright stars, exquisite detailed photorealism. TOP ROW LEFT (1/6,1/4) pink red violet Orion nebula M42 with a brilliant central white cluster. TOP ROW MIDDLE (1/2,1/4) blue and rusty orange intricate tangled filamentary Crab nebula M1 on black. TOP ROW RIGHT (5/6,1/4) The Ring nebula M57 as a perfect colorful bright oval ring of red gold gas and turquoise inside on black. BOTTOM ROW LEFT (1/6,3/4) Eagle Nebula The Pillars of Creation towers of golden brown dust in blue-green emission nebula. BOTTOM ROW MIDDLE (1/2,3/4) the Tarantula Nebula, sprawling pink tendrils, dark cavities, champagne gas and thousands of tiny blue stars. BOTTOM ROW RIGHT (5/6,3/4) Pleiades with seven very bright blue stars in silky cobalt blue reflection nebula streamers. Everything floats alone on a BLACK background. All 6 different deep sky objects arranged in a single atlas.

## 音频与图标

[assets/space/voyage.mp3](assets/space/voyage.mp3) 为 OpenAI Sound 生成的 105 秒原创无歌词环境配乐，经过淡入、淡出及 MP3 编码。音乐默认为关闭状态，播放时循环。站标使用原创 SVG 路径，README 配图为实际网页截图。

## 行星贴图

见 [球面地图来源与许可](PLANET-CREDITS.md)。
