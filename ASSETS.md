# 素材制作说明

星系盘和深空背景使用 OpenAI 内置图像生成工具制作。两张图用于艺术示意。星系盘以不同的旋转角度、尺度和倾斜度复用，不能据此辨认真实星系的具体结构。前景亮星、悬停光环、轨迹与飞行星芒由 Canvas 实时绘制。

## 星系盘

文件为 [assets/space/milky-way.png](assets/space/milky-way.png)。生成提示词如下。

> Use case: scientific-educational. Asset type: astronomy simulator additive texture. Generate a square 2048x2048 cinematic photorealistic visualization of one Milky Way barred spiral galaxy, seen exactly FACE ON from directly overhead, disk circular, core precisely centered. A dazzling white-gold central bulge with a short subtle bar, golden ochre dust lanes interleaved with high-contrast deep ink black branching shadows, sweeping graceful asymmetrical arms studded with millions of tiny silver-blue stars, ice blue, subtle periwinkle dust and a few tiny rose star forming knots. Gorgeous intricate cosmic filaments resolved at many scales, Hubble telescope high dynamic range and a realistic organic grain, majestic but scientifically believable. Whole isolated galaxy in a pure pitch black vacuum, outermost faint arms softly fade to pure black by 96% of image width with a 2% black margin on all sides, no clipping. No extra galaxies, no bright foreground stars, no flares or rays, no UI, no text, no border.

## 深空背景

文件为 [assets/space/sky.png](assets/space/sky.png)。生成提示词如下。

> Use case: photorealistic-natural. Asset type: full-bleed deep space backdrop plate for an interactive astronomy app, ultra-wide landscape 16:9, 2560x1440. A richly detailed yet very dark photographic deep-sky starfield as seen by an observatory, lots of small distant sharp stars with a wide range in size, subtly scattered across entire frame against very dark navy-black space. Very faint wisps of midnight sapphire and muted blue-black interstellar dust at upper left and lower right edges with tiny muted violet highlights and occasional clusters of powder-fine gold stars, a few scattered extremely distant miniature barely perceptible galaxies. Delicate natural gradients of cosmic clouds sweeping diagonally, a deep 3D feeling. Keep it subtle and restrained throughout, with a dark center and plenty of near-black negative space, as a background behind other luminous objects. No main subject, no large galaxy, no planets, no sun, no horizon, no lens flares, no text, no graphic elements or watermark.

## 音频与图标

[assets/space/voyage.mp3](assets/space/voyage.mp3) 为 OpenAI Sound 生成的 105 秒原创无歌词环境配乐，经过淡入、淡出及 MP3 编码。音乐默认为关闭状态，播放时循环。站标使用原创 SVG 路径，README 配图为实际网页截图。

## 行星贴图

见 [球面地图来源与许可](PLANET-CREDITS.md)。
