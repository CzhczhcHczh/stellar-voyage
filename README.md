# 星海漫游 · Stellar Voyage

从本星系群出发，沿着银河系的旋臂找到太阳系，再飞抵地球与月球。最后一站可以做一个小实验。如果月球只公转、不自转，我们还能一直看到它的同一面吗？

![星海漫游的宇宙全景，银河系处于可选中状态](assets/preview.png)

## 环境、安装与运行

使用支持 Canvas 2D、Pointer Events 和原生对话框的现代浏览器。建议使用桌面版 Chrome 或 Edge，保持 JavaScript 开启。Windows 上已用 Chrome 159 和 Edge 159 验证主流程。移动端布局使用浏览器模拟视口检查。

1. 从 [GitHub 仓库](https://github.com/CzhczhcHczh/stellar-voyage) 的 **Code → Download ZIP** 下载源码并完整解压，或执行下面的 Git 命令。
2. 在项目根目录双击 **index.html**，也可以把它拖入浏览器。请保留 `js`、`css` 和 `assets` 的相对位置。
3. 等待星图出现。鼠标移到画面中的银河系，看到高亮后点击。音频默认关闭，可用右上角的扬声器按钮开启。

```sh
git clone https://github.com/CzhczhcHczh/stellar-voyage.git
cd stellar-voyage
```

项目没有需要安装的运行依赖，无须构建、联网、注册账号或启动后端。如果需要通过本地 HTTP 地址预览，可选用 Python 3，在项目根目录执行以下命令。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

访问 [本机预览](http://127.0.0.1:8000/)，按 Ctrl+C 停止服务。使用静态托管时将根目录原样部署即可。

## 一次完整的漫游

| 场景 | 可以尝试的操作 |
| --- | --- |
| 宇宙全景 | 点击仙女座或三角座星系读图鉴，点击高亮的银河系向内飞行。 |
| 银河系 | 区分银心与太阳系的位置，点击旋臂上的太阳系标记。 |
| 太阳系 | 观察八颗行星与小行星带，暂停后数出第三条轨道，点击地球。 |
| 地月系 | 比较地球昼夜交替和月球绕行。开启潮汐锁定实验，切换两种自转状态。 |

点击左侧按钮也能进入下一层。移动端按钮位于星图下方。顶部导航可重复进入任一层。每次换层都会重置该层的演示时间和视野，保留播放状态和倍速。

### 潮汐锁定实验

选择 2×，开启实验。青色箭头表示月球正面的方向，随公转始终指向地球。选择「停止自转」，箭头变橙，朝向固定。等约 8 秒，月球运行到轨道另一端，此时地球看到的是另一侧。切回「同步自转」可恢复对照状态。

演示中月球的公转和同步自转共用 32 秒周期，地球自转周期单独压缩为 9 秒。现实中月球绕地球公转一周和自转一周都约需 27.3 天。这里从外部观察轨道，忽略月球天平动和轨道偏心。星系图为艺术示意，天体大小、距离、速度和照明经过简化，画面不能用来预测实际天象。

### 操作与记录

| 操作 | 鼠标、触摸或按键 |
| --- | --- |
| 切换层级 | 顶部路径，数字 1 至 4，左右方向键。Esc 关闭图鉴或返回上一级。 |
| 移动和缩放 | 鼠标拖动、滚轮、单指移动、双指缩放。键盘 + / − 或右下角按钮。R 复位。 |
| 控制时间 | 空格或播放键暂停、继续。选择 0.5×、1×、2×、5× 会按选定速度播放。 |
| 查阅资料 | 打开「天体图鉴」浏览 15 个条目，选择收藏或保存最多 120 个字符的观测笔记。 |
| 辅助功能 | 点击底部问号查看指南。系统开启「减少动态效果」时默认暂停，点播放键可继续。 |

图鉴使用浏览器本地存储 `stellar-atlas-v1`。点击「保存笔记」后才会写入，清空后再次保存即可删除。收藏与笔记不上传。请用同一浏览器和相同地址查看记录。移动文件、更换地址、无痕模式或清除浏览数据可能使记录不可用。禁用存储时仅在当前会话保留。

## 实现与文件

| 文件 | 主要内容 |
| --- | --- |
| [index.html](index.html)、[css/style.css](css/style.css) | 单屏布局、原生对话框、导航与移动端适配。 |
| [js/data.js](js/data.js) | 场景文案、天体资料和独立的动画参数。 |
| [js/app.js](js/app.js) | 状态更新、交互事件、镜头切换、标签避让、图鉴与笔记。 |
| [js/scene.js](js/scene.js) | 星空合成、轨道投影、相机与点击判定。 |
| [js/planets.js](js/planets.js) | 经纬度采样、球面明暗、地球夜灯、太阳日冕与土星环。 |
| assets/ | 离线贴图、图标、星空、星系盘和配乐。 |
| [tests/check.html](tests/check.html) | 直接调用场景和渲染代码的离线回归测试。 |

动画使用 `requestAnimationFrame` 和两帧之间的时间差推进。天体中心先在世界坐标中计算，再投影到屏幕。文字锚点和点击检测都读取同一份坐标。地月场景用 `x = a cos(θ)`、`y = b sin(θ)` 计算投影后的月球轨道。停止自转只固定月面朝向，不改变 θ，所以轨迹保持一致。

## 验证

完整解压后，直接双击 **tests/check.html**。成功时会显示「全部通过」和七条实测结果。测试比较球体转过 90° 与 360° 时的像素，检查 0、8、16、24、32 秒两种月面朝向和轨道位置，并在平移缩放后验证三处入口。不同浏览器的像素计数可能稍有差异。

手动复查时可以断开网络，从宇宙全景依次进入地月系，打开实验，再收藏月球、保存笔记并刷新页面。点击「天体图鉴 → 有笔记」应能找回记录。若贴图变为简化球体，请确认已完整解压并保留 `assets/planets/textures.js`。小屏上若相邻行星标签临时隐藏，可以暂停、放大或直接打开图鉴。

## 资料与素材

- 星系与距离参考 NASA Science 的[星系介绍](https://science.nasa.gov/universe/galaxies/)、[银心](https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-is-the-center-of-our-galaxy-like/)、[仙女座与三角座星系](https://science.nasa.gov/image-article/apod-2013-september-26-m31-versus-m33/)。
- 太阳系与行星资料参考 NASA Science 的[太阳系概况](https://science.nasa.gov/solar-system/solar-system-facts/)、[太阳](https://science.nasa.gov/sun/facts/)、[行星目录](https://science.nasa.gov/solar-system/planets/)、[地球](https://science.nasa.gov/earth/facts/)和[月球](https://science.nasa.gov/moon/facts/)。
- 行星、太阳和月球的球面贴图来自 [Solar System Scope](https://www.solarsystemscope.com/textures/)，使用 CC BY 4.0。原文件、署名和处理方式见 [PLANET-CREDITS.md](PLANET-CREDITS.md)。
- 交互构想来自项目作者。OpenAI Codex 辅助实现代码、调试和自动化测试。星系盘、深空背景和原创配乐使用生成式工具制作，详见[素材制作说明](ASSETS.md)。
