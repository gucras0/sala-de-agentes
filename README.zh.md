# 智能体教室

> **最终版 labs115 — Sala de Agentes 已以 37 种语言发布。Android 已在特定场景测试，未完全验证。**

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**浏览器里的 AI 学校：便宜的解决简单的，强的用你的内容训练弱的。省你的额度。**

AGPL-3.0-or-later 许可证 · 37 种语言 · 版本 labs114 · 开源

## [▶ 立即使用](https://gucras0.github.io/sala-de-agentes/)

1. 写下任务，或者添加书籍。
2. 粘贴你的 AI 密钥（可选——只留在当前标签页）。
3. 发送并查看回答；成绩单、考试和毕业在“更多选项”里。

| 平台 | 如何使用 |
|---|---|
| Web、Android 和 iOS | 在浏览器里用，不用安装 |
| Linux | `.deb` — Synaptic/apt ([linux/README.md](linux/README.md)) |
| openSUSE/Fedora | `.rpm` — zypper ([opensuse/README.md](opensuse/README.md)) |
| Windows | `.zip` ([windows/README.md](windows/README.md)) |
| macOS | `.app` ([macos/README.md](macos/README.md)) |
| TempleOS | 在外：它没有网络 |

下载到电脑：Linux .deb (Synaptic/apt) · openSUSE/Fedora .rpm · Windows .zip · macOS .app —— 详情见 [desktop/README.md](desktop/README.md)。Android/iOS：在浏览器里用，不用安装。

软件已经做好。社区朋友：请测试，并告诉我们哪里坏了（设备 + 卡住的步骤）。在 Patreon 捐助：https://www.patreon.com/c/rubikscubehumanrights —— AI 每月要花两架钢琴的钱。🎵 Rubik's Cube Human Rights

[完整文档](docs/README.md) · [在 Minecraft 里重看 AI 对局](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1) · [在 Patreon 捐助](https://www.patreon.com/c/rubikscubehumanrights) · [Rubik's Cube Human Rights](https://humanrights.bio.link/)

## 介绍

每年，成千上万的 RPG 书籍、漫画和游戏永远到不了会爱它们的人手里——不是因为没人想要，而是因为翻译缓慢、昂贵，并被锁在出版社后面。巴西的一个孩子、边境上说瓜拉尼语的人、台湾的一个粉丝：他们等上好几年，或者永远等下去。

我们建了出路。**Rubik's Cube Human Rights Translator** 完全在你的浏览器里运行——不用安装，不用注册，没有服务器读你的书。上传 PDF，粘贴你自己的 AI 密钥，选择地球上任何一种语言，按一个按钮。出来的就是另一语言的书，逐页排版，原始大小，图画在原位，准备好打印。漫画保留它的气泡和拟声词。字幕保留它的时间。整个图书馆在你睡觉时排队翻译。

而且它不编造：你的词汇表和参考书管着每一个术语，从封面到索引都审计过，在花掉哪怕一次额外 AI 调用之前先做本地修正。37 种界面语言——瓜拉尼语第二，希伯来语和阿拉伯语从右到左，包括图皮语和苏美尔语。Android、iOS、Linux、Windows、macOS。AGPL-3.0-or-later 开源。

它旁边是**智能体教室**：几个 AI 在一个房间里，便宜的做简单的工作，强的用你的内容训练弱的——成绩单、考试、毕业——甚至在后台玩 Minecraft，建造引用你的书的世界。

这不是创业演示。它已经完成、测试过、发布了，已经在社区手里，下面放着 Rubik's Cube Human Rights 乐队的爵士乐。语言是古老的支配。PDF 进，书出——打印出来，面对殖民主义。

AI 每月要花两架钢琴。帮我们让它继续演奏：https://www.patreon.com/c/rubikscubehumanrights

我做这个翻译器，是为了没人必须为一本书的翻译被掐脖子。2009 年发生在我身上。也可能发生在你身上。

<details>
<summary>详情：它如何工作、背景对局、路线图和致谢</summary>

📚 添加书籍 · 下一步引导选项: 🎓 用这些书训练 · ❓ 询问这些书 · 📝 书籍考试 (PDF · CBZ/ZIP · TXT · MD · JSON · CSV · SRT/VTT/ASS)

“更多选项”中的 AI 游乐场：圣母会教育学（在场、简单、家庭精神、热爱工作）和建构主义（做中学、预测-解释-检查、错误变成一课）的实验，与任何圣母会机构无关。

## 工作原理

粘贴一个或多个 AI 密钥，想用不同公司的也可以。教室能从密钥的格式认出是哪家公司，密钥只留在当前标签页——关掉就没了。没有密钥也能用：你会得到一段现成的提示词，复制粘贴到你想用的 AI 里就行。

写下任务，或者上传你的书，在书的基础上提问。教室直接在你的设备上衡量难度，不花 AI：简单的给便宜的，难的给强的。如果一个失败了或者回答太短，下一个自动接手——你只为真正需要的部分付钱。

在这所学校里，一个 AI 用你的内容训练另一个 AI：强的纠正弱的，准确说出它哪里做对了（具体的正向强化，不是空洞的夸奖），也指出它在哪里跌倒。弱的慢慢学会你的主题，开始自己解决问题。成绩单显示谁答对最多，考试来检验，笔记本保存学到的东西，好成绩就变成毕业。

## 你的API密钥

只有一个输入框，一次一把密钥：公司由密钥格式识别。再粘贴一把密钥，就多一家公司。Watson 会打开 Project ID 输入框；Cloudflare 会打开 Account ID。密钥只留在当前标签页，永不保存、永不发给我们；任务从你的浏览器直达所选 AI，统计留在设备上。

- 音乐：Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Rubik's Cube Human Rights 的项目。开源。

## 背景对局说明

- **IA Labs 以 OFF 启动：**每次打开，实验功能都是关的，哪怕粘贴了 API。打开 ON/OFF 后，对局在界面背后运行，任务进度一层层把作品垒起来。
- **对局里的书：**添加了书（或设备上存了书）时，每一层都会引用书中的一段，让观看者看到智能体理解了什么。没有书，世界自由而缓慢地打开。
- **她们建造并交谈：**建筑、世界或纪念碑在每一层都伴随着正强化而升起；在各部分之间，她们以轻松的幽默交谈。这是本地演出：没有额外的 AI 调用，也不消耗你的密钥。 每个AI每次说话时都会报出其唯一的会话代码。
- **镜头与反馈：**电影镜头、环绕、摇臂、特写、俯视、等距总览和苍蝇视角；观看者给出 💚/👎，被强化的镜头会在接下来的重播中出现得更多，仅限此设备。
- **保存的重播：**最多 20 次之前的会话会保留在设备上，不会重复，以便再次下载 JSON；清除网站数据会删除这些重播。
- **MP4 和 YouTube：**结束时，会话会以 JSON、延时摄影会以 MP4 自动下载（如果浏览器只支持 WebM，文件名会写明 WebM），并附有现成的标题、描述和标签；上传到 YouTube 只能使用你的账户，密钥绝不会进入文件，分享前请检查会话中的书籍片段。

## 诚实的限制和如何测试

站点 ?v=labs114，37 种语言。软件已做好，供社区测试：在真机上安装软件包、用真密钥在 Android 上测试，仍是社区的测试——坏了就开工单，写明设备 + 卡住的步骤。软件包是散装的，没有 APT/OBS 仓库，也没有 Windows/Apple 签名。Android/iOS：在浏览器里用，不用安装。TempleOS 留在外面：它没有网络。

## Roadmap

- [x] 阶段 1/4 ✓ KISS · PDF/漫画/字幕 · 术语表
- [x] 阶段 2/4 ✓ 排版/印刷 · bulk · 书库
- [x] 阶段 3/4 ✓ 智能体学校 · 学习 · SRD
- [x] 阶段 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 种语言
- [x] 阶段 5 ✓ 游击：轮换 · patch · 卫生 · 校准
- [x] 阶段 6 ✓ 离线 · 表格 · 内文 · 封面 · 审校 · 同源词

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] KISS 引导式学校：任务、可选密钥、回答；其余在“更多选项”中
- [x] 11 个 APIs，使用本人的密钥，仅在标签页中；便宜的做简单的，强的做难的，自动升级
- [x] 一个 AI 用本人的内容训练另一个 AI：成绩单、考试、笔记本、毕业、正向强化
- [x] 游乐场：马里斯特教育学 + 建构主义、课程模板、注明出处（包括韩国文章）
- [x] 引导式书籍：添加、训练、提问、考试；图书馆和统计数据仅保存在设备上
- [x] **IA Labs 以 OFF 启动：**每次打开，实验功能都是关的，哪怕粘贴了 API。打开 ON/OFF 后，对局在界面背后运行，任务进度一层层把作品垒起来。 · MP4
- [x] Minecraft/Minetest：房间、摄像头、图书集体作品、带 Twitch 菜单和聊天的重播
- [x] 37 种语言，瓜拉尼语排第二；乐队音乐；PWA 离线
- [x] 轻量 Forma 式体素 ON/OFF：每次打开 IA Labs 都是 OFF；打开后每个 API 都是一名玩家，有用户代码和独特个性，侧栏从书里发梦呓
- [x] 对局日报：每个 API 的游玩时间和个性，按天汇总，只存在设备上
- [x] 漂浮气泡 💬 直播 AI 主体化；科学参考与 FOSS 在路线图中说明
- [x] API 作为 Minecraft 主播，关闭直播按钮，Adamastor 示例（卡蒙斯，公有领域）
- [x] API 哈希创建世界（提供商+代码，永不用密钥）· 上传教师参数（JSON/键=值）
- [x] 🧪 IA Labs — donate for more · API 心理健康医院阶段（右上角），每次打开实验功能都是 OFF；在气泡里了解更多，有免费 API 示例（Gemini、Groq、OpenRouter、NVIDIA、Mistral——请核对限额，密钥只在标签页）
- [ ] 在社区的 Android 上用真实密钥测试并修复工单
- [ ] 仅当社区在测试中要求时才添加新功能

</details>

## 🙏 致谢所咨询的人工智能

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
- Grok (xAI)
- Qwen (Alibaba)
<!-- labs114-i18n -->
## 💬 女士们的房间 — labs114

[chat.html](https://gucras0.github.io/sala-de-agentes/chat.html) · [📖 Google 教程 — 免费密钥和整个 Sala，在手机上一步一步](docs/i18n/zh.md) · [CHANGELOG.zh.md](CHANGELOG.zh.md)

1. 🔑 1. 放入我的 API
2. ✍️ 2. 写下主题
3. ▶ 打开房间：她们自己交谈
4. 📋 复制日志以粘贴给 Muse
