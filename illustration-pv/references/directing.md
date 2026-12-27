# 按画面导演

## 看图和选镜

独立命令用 FFmpeg 在本机采样画面的明暗、颜色、细节与帧间变化，生成三个构图候选。视频抽开头约 3 秒内至多十帧，帧目录取分布在序列中的样本。候选框可能跟着灯光或文字走，不能保证识别人物、真实天气或物体。用 Codex 时结合原图写分镜说明，特别留意背光、小脸、画面边缘和主角之外的高亮物体。

| --style | 默认镜头 | 节拍 | 重点 |
| --- | ---: | --- | --- |
| summer | 7 | 120 BPM · 14 秒 | 经典三联画、换景、海报反转 |
| rain | 5 | 75 BPM · 16 秒 | 环境、细节、平移、近景、留白 |
| pond | 6 | 80 BPM · 15 秒 | 沿水面到人物，花瓣、萤光、涟漪 |
| snow | 4 | 72 BPM · 16.67 秒 | 长推镜、雪粒、雾和柔和叠化 |
| speed | 9 | 150 BPM · 9.6 秒 | 快切、倾斜跟拍、划屏和冲刺海报 |
| neon | 8 | 128 BPM · 约 12.2 秒 | 扫描、错位、双色灯光与分屏 |
| quiet | 5 | 96 BPM · 12.5 秒 | 线索不足时选用的轻运镜 |

默认 `auto`。指定风格优先于图像推断，未指定时先看说明中的 tags，再用像素特征。内置 `--demo` 默认保留经典灯塔动画，可加 `--style snow` 等比较。输出的 `director.json` 记录初始判断和声音分析，后续剪辑改 `pv.json`。

## 写一份分镜说明

将下面的示例改成适用于当前素材的 `brief.json`，传给 `--brief brief.json`。所有字段可选。命令行选项覆盖同名配置。

```json
{
  "tags": ["雨夜", "窗边"],
  "notes": "先看窗外远灯，再看杯口蒸汽，最后回到人物眼睛。",
  "title": "港湾夜雨",
  "subtitle": "RAIN AT THE HARBOR",
  "opening": "灯火隔着一场雨",
  "answer": "等一艘晚归的船",
  "focus": [0.78, 0.31],
  "detail": [0.34, 0.79],
  "motion": [0.22, 0.42],
  "intensity": 0.9,
  "zones": {
    "window": [0, 0, 0.69, 0.76],
    "steam": [0.34, 0.72],
    "protect": [0.7, 0.05, 0.3, 0.51]
  }
}
```

- 点用 [x/图宽, y/图高]，原点是完整原图左上角。矩形用 [左, 上, 宽度, 高度]，都在 0 到 1 内。主焦点 focus 通常放在眼睛，detail 放在手或道具，motion 放在发梢、旗子或水面。经典三联画依次使用这三点。
- `zones` 的 window 控制玻璃雨滴与散景范围，protect 减弱前景粒子，steam、water、breath、lamp 各是一个点。水纹、蒸汽、呼气需同时有定位点和对应镜头效果。原片已有特效时用 `"omitEffects":["snow"]` 等移除，或用 `--intensity 0.6` 减轻。强度 0–2，经典版主要控制光点和风。
- `palette` 可覆盖 ink、paper、accent、sun、sky 的六位十六进制色值。片名 1–12 字，英文副标题最多 26 字，opening 和 answer 各 1–10 字，stamp 一个字，print 适合简短英文。
- 新风格可复制并调整 `pv.json` 的 shots 和 beats，顺序一一对应。也可通过说明文件一次提供两项。镜头 2–12 段，每段至少 3 帧。经典七镜头的内部动画留在 Shots.tsx，可改拍数、配色、取景点，若想重排则用下方通用镜头。
- 通用镜头 id 可选 establish、close、travel、portrait、water、finale、ignite、punch、bank、split、poster、scan。target 选 focus、detail 或 motion。zoom 是起止放大倍数 [1,4] 范围。transition 可选 cut、fade、dissolve、veil、flash、signal、slash。text 可省略或用 opening、answer。effects 为数组，可含 glow、rain、bokeh、mist、snow、steam、breath、fireflies、ripples、motes、petals、streak、dust、glitch、lines。

```json
{
  "shots": [
    {"id":"travel","target":"motion","zoom":[1.2,1.5],"transition":"fade","effects":["rain"],"text":"opening"},
    {"id":"portrait","target":"focus","zoom":[1.1,1.6],"transition":"dissolve","effects":["bokeh"]},
    {"id":"finale","target":"focus","zoom":[1.3,1.1],"transition":"dissolve","effects":["glow"]}
  ],
  "beats": [6,6,4]
}
```

## 输入和声音

JPG、PNG 用整图。H.264 视频按 30 fps 解码，最多取建项时的片长，短于时间线会重复。透明 PNG 序列按文件名自然排序，保持完整等尺寸画布，至多 1800 张。`--source-fps` 指定序列帧率。搭配 `--plate 背景.png` 或 `--cutout`。视频默认不带声音，可将同一文件再作为 `--music` 输入。

默认拍数 × 60 ÷ BPM 决定时长，按累计时间取整到帧。`--seconds` 可把全片按比例定在 4–60 秒。`--bpm` 为 40–240。音频最多导入 60 秒，`--music-offset` 是从开头略去的秒数。未锁定速度时，只有稳定且接近所选风格的节拍估计才会被采用。无明显重拍时保留预设速度。未锁时长、速度和拍数时，短配乐若有至少 6 秒可自动收短分镜。过短的锁定配乐会报错。对照 `out/cuts.json` 与试听校正，音量 volume 在 0–1 之间。

## 局部动作

已有成片直接用 `--input`。只有源图且需要长发等局部动作时，选用可选的 [animate-still](https://github.com/uuutto/animate-still) 桥接。需要它的本地 Python、See-through 权重和 Mesh Avatar Studio 环境。输入、拆层和个人工程留在该工具的私有项目目录。独立 PV 剪辑不需要安装它。

在技能目录调用 `python scripts/animate.py source.png --name study` 进行自动拆层，已有完全匹配的拆层会复验缓存。检查 PSD 和遮挡，按 animate-still 的长发指南逐图校准发根、发梢和眼睛。通过 `--recipe` 仅运行明确选择并已审阅的本地 Python 配方。或者用 `--run` 复用同图已验收的成片。未指定 focus 时读取成片记录中的眼区中心。两种方式都保持原图及旧工程不变。

```sh
python scripts/animate.py source.png --name study --recipe scene.py --project new-film -- --style summer
python scripts/animate.py source.png --name study --run hybrid --project another-film --brief brief.json -- --bpm 120
```

相邻目录没有安装 animate-still 时传 `--skill` 指向其含 SKILL.md 的目录。只有分层结果时不会自动猜测人物骨骼或创建眨眼。先校准，复核运动幅度和遮挡，再在生成的工程目录安装依赖和预览。

## 运行检查

用 Node.js 22 或 24、npm、ffmpeg 和 ffprobe。初次安装依赖和浏览器可能需要联网。可设 `REMOTION_BROWSER_EXECUTABLE` 指向 Chrome Headless Shell。内存紧张时用 `PV_THREADS=2`。PowerShell 可用 npm.cmd。改完镜头再运行 `npm run preview` 和 `npm run render`，对照 12 格分镜、实际切点、音频及黑帧和卡帧报告。
