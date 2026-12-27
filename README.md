<h1 align="center">插画转动画 PV</h1>

<p align="center">
  用 Codex 或命令行，把插画、循环视频或透明 PNG 序列剪成横屏短片。<br>
  2.0 提供 7 种剪法。先看分镜方案，再用 Remotion 和 FFmpeg 在本地渲染。
</p>

<p align="center">
  <a href="https://github.com/uuutto/illustration-pv/archive/refs/heads/main.zip"><strong>下载完整项目</strong></a> ·
  <a href="https://github.com/uuutto/illustration-pv/releases/latest/download/illustration-pv-skill.zip">独立 Skill</a> ·
  <a href="./docs/directions.jpg">对比三种剪法</a> ·
  <a href="./illustration-pv/references/directing.md">分镜与参数</a> ·
  <a href="./README.en.md">English</a>
</p>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="./docs/poster.jpg">
  <img src="./docs/demo.webp" width="100%" alt="海风来信。镜头从灯塔拉开，灯室、门廊和白帆分入三格，再切到套色海报和片名。">
</picture>

<p align="center">
  <strong>《海风来信》</strong> · 14 秒 · 7 段镜头 · 120 BPM · 静音<br>
  <a href="https://github.com/uuutto/illustration-pv/releases/latest/download/letters-from-the-sea.mp4">下载 1080p MP4</a> ·
  <a href="./docs/storyboard.jpg">看 12 格分镜</a> ·
  <a href="./docs/poster.jpg">看片名海报</a>
</p>

第 6 秒，灯室、门廊、白帆依次进入三格。第 8 秒，灯塔变成剪影，画面切到一张橙红色海报。换成自己的插画时，你可以用三个取景点决定观众先看哪里，再用拍数控制每个镜头停多久。

《海风来信》的海景和旗子、帆船的动作都由 [React 和 SVG](./illustration-pv/assets/studio/src/Coast.tsx) 绘制。换成单张插画后，可以做运镜、转场、动态排版和局部环境效果。人物眨眼、发丝摆动等动作需要已有动画，或先拆层并逐图校准。

## 同一座灯塔，三种剪法

![同一幅灯塔画的雨夜、雪景和竞速分镜，各行依次是开场、过程与片名](docs/directions.jpg)

雨夜版用 5 个镜头从窗外的帆船慢慢推向塔灯。雪景版只切 4 段，给雪花留出飘落的时间。竞速版在 9.6 秒里切了 9 段，用斜线分屏把灯塔和帆船放在一起。

在仓库根目录执行下面这条命令，就能看到雨夜版的镜头、取景点和拍数。需要 Node.js 22 或 24、FFmpeg 和 ffprobe。把 `rain` 换成 `snow` 或 `speed` 就能对比另外两版。`--plan-only` 只打印方案，不创建工程。

```sh
node illustration-pv/scripts/create.mjs --demo --style rain --plan-only
```

## 7 种风格怎么选

| 风格 | 镜头数 | 默认时长 | 画面变化 |
| --- | ---: | ---: | --- |
| `summer` 夏日 | 7 | 14 秒 | 三联画、彩色套印、海报片名 |
| `rain` 雨夜 | 5 | 16 秒 | 细雨、灯光散景、慢推与叠化 |
| `pond` 水岸 | 6 | 15 秒 | 花瓣、萤光、局部水纹 |
| `snow` 雪景 | 4 | 16.7 秒 | 多层雪粒、雾、长镜头 |
| `speed` 竞速 | 9 | 9.6 秒 | 跟拍、划屏、速度线 |
| `neon` 霓虹 | 8 | 12.2 秒 | 扫描线、错位和分屏 |
| `quiet` 静景 | 5 | 12.5 秒 | 平移、留白与细微光点 |

想试自己的插画，把 `art.png` 换成图片路径，省略 `--style` 就能看到推荐方案。

```sh
node illustration-pv/scripts/create.mjs --input "art.png" --plan-only
```

命令行在本机分析明暗、颜色、边缘和帧间变化，给出风格与取景点建议。单凭像素可能把夜景认成雨景，也可能把灯光选为焦点。用 Codex 时，可以让它对照原图校正取景，标出窗户、水面等区域，让雨滴落在玻璃上、水纹留在水面。

用 `--style` 指定风格，或用 `--brief brief.json` 传入[分镜说明](./illustration-pv/references/directing.md)，自定镜头、转场和效果。新工程里的 `director.json` 记录选择依据，`pv.json` 控制实际剪辑。

**升级旧版**时保留已经生成的工程。先将旧技能文件夹移到备份位置，再安装新版。要复用经典剪法，在新建命令中指定 `--style summer`。

## 先跑《海风来信》

不用准备画稿、音乐或 Codex 账号。安装 **Node.js 22 或 24、npm、FFmpeg 和 ffprobe**，确保终端能找到它们。首次安装依赖和下载渲染浏览器通常需要联网。

解压完整项目，在含有 `install.mjs` 的目录执行以下命令。脚本会在仓库旁边创建 `my-pv`，已有同名目录时请换个名字。

```sh
node illustration-pv/scripts/create.mjs ../my-pv --demo
cd ../my-pv
npm ci --no-audit --no-fund
npm run preview
```

单独使用 `--demo` 会生成经典七段版。要渲染上图第一行，建项时在 `--demo` 后加 `--style rain`，并选一个新目录。打开 `out/storyboard.jpg`，检查画面裁切和片名位置。要拖动时间轴看效果，运行 `npm run studio`。确认后，在同一工程目录执行下面的命令。

```sh
npm run render
```

成片在 **`out/PV.mp4`**，分辨率为 1920 × 1080，帧率为 30 fps。经典版共 420 帧，雨夜版共 480 帧。同目录还有海报 `cover.jpg`、切点表 `cuts.json` 和解码报告 `report.json`。再次渲染会更新同名输出，想保留旧版请先另存。

## 在 Codex 里剪自己的片子

在**仓库根目录**运行 `node install.mjs`，将技能装到 `$CODEX_HOME/skills/illustration-pv`。未设置 `CODEX_HOME` 时默认使用 `~/.codex/skills/illustration-pv`。安装脚本不会覆盖同名目录。

如果下载的是独立 Skill，解压后把含有 `SKILL.md` 的整个 `illustration-pv` 文件夹放进上述 `skills` 目录即可。新开一个 Codex 会话，附上素材，试试这段提示词。

```text
用 $illustration-pv 看这张插画，确定主角、画面情绪和运动方向。
按画面选择镜头、转场和音乐节奏，保留原有动作。片名《风过站台》。
先写一份分镜说明，再做横屏 PV。
先检查 12 格分镜，调整裁切，再导出 MP4 和可编辑工程。
```

## 直接用命令换素材

把 `art.png` 换成自己的图片路径。从仓库根目录创建另一个工程，进入 `../next-pv` 后重复上面的依赖安装、预览和渲染步骤。

```sh
node illustration-pv/scripts/create.mjs ../next-pv --input "art.png" --title "风过站台" --subtitle "LAST TRAIN" --focus 0.45,0.25 --detail 0.40,0.53 --motion 0.76,0.42
```

| 素材 | 替换上面的输入参数 | 画面如何处理 |
| --- | --- | --- |
| JPG 或 PNG | `--input "art.png"` | 整幅画一起移动，用取景和排版引导视线。 |
| 循环视频 | `--input "loop.mp4"` | 保留已有动作。源片较短时循环使用，默认不带原声。 |
| 透明 PNG 序列与底图 | `--input "frames" --plate "background.png" --source-fps 30` | 前后景分开。帧按文件名中的数字排序，须保留同尺寸完整画布。没有底图时用 `--cutout` 替代 `--plate "background.png"`。 |

### 需要眨眼或发丝摆动时

已有微动视频可以直接导入。只有原图时，可选用 [animate-still](https://github.com/uuutto/animate-still) 自动拆层，检查遮挡并校准眼睛和发梢，再把确认过的局部动画交给 PV 剪辑。[接入步骤和运行示例](./illustration-pv/references/directing.md#局部动作)列出了额外依赖。普通剪辑无需安装它。

### 先调三个取景点

打开新工程里的 `pv.json`。从原图左上角量起，横坐标除以图宽，纵坐标除以图高。例如在 1600 × 2000 的画布上，眼睛位于 (720, 500)，就把 `focus` 写成 `[0.45, 0.25]`。

- 经典版的 `focus` 决定开场和回看时的主焦点。三联画的三个窗口依次使用 `focus`、`detail`、`motion`。
- `opening` 和 `answer` 是两句竖排文案，`stamp` 是单字印记，`print` 是海报底字。修改 `palette` 可以统一色调。

### 用拍数控制时长

经典版的 `beats` 为 `[7, 1, 4, 4, 4, 4, 4]`，共 28 拍。保持拍数不变，120 BPM 是 14 秒，140 BPM 是 12 秒。只想让片名多停两秒，在 120 BPM 下把最后一个 `4` 改成 `8` 即可。

创建工程时可追加 `--music "theme.wav" --bpm 120`。音频开头有空白时，加 `--music-offset 0.25` 跳过前 0.25 秒。显式设置 BPM 时按指定值排镜，未指定时会参考本地音频脉冲。强拍不明显时保留风格默认值，请试听确认。用 `--seconds 12` 可指定成片时长。配乐与锁定时长不符时预检会提示。不提供配乐则导出静音视频。

<details>
<summary>遇到问题，或想改镜头代码？</summary>

- Windows 上如果 PowerShell 无法执行 npm 脚本，可改用 `npm.cmd`。内存紧张时把环境变量 `PV_THREADS` 设为 `2`。
- 已有兼容的 Chrome Headless Shell 时，将 `REMOTION_BROWSER_EXECUTABLE` 设为其可执行文件的绝对路径。
- 在生成的工程里用 [`src/Direction.tsx`](./illustration-pv/assets/studio/src/Direction.tsx) 调整新风格，用 [`src/Weather.tsx`](./illustration-pv/assets/studio/src/Weather.tsx) 修改环境动效。经典版修改 [`src/Shots.tsx`](./illustration-pv/assets/studio/src/Shots.tsx) 调整镜头与排版，修改 [`src/Canvas.tsx`](./illustration-pv/assets/studio/src/Canvas.tsx) 调整取景和分层。更多选项见[导演指南](./illustration-pv/references/directing.md)。
- 在仓库根目录运行 `node --test tests/smoke.mjs`，检查节拍计算、技能安装、输入校验和覆盖保护。

</details>

分享成片前，请确认插画、字体和音乐的使用范围。
