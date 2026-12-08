# 智能体教室

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**Anon，直说重点：**打开[在线演示](https://gucras0.github.io/sala-de-agentes/)，用你的真密钥在 Android 上测试——无需注册、无需安装，密钥只留在这个标签页。坏了？开一个工单，写明设备和卡住的步骤。

**Windows · macOS · Linux (.deb) · openSUSE (.rpm):** [sala-de-agentes](desktop/README.md) — offline no aparelho.

[⛏️ 在 Minecraft 里看 AI 们](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1)

📚 添加书籍 · 下一步引导选项: 🎓 用这些书训练 · ❓ 询问这些书 · 📝 书籍考试

KISS 引导界面：只有一条路，一步一步 — 任务、可选密钥、发送并查看回答；其余在“更多选项”里。
“更多选项”中的 AI 游乐场：圣母会教育学（在场、简单、家庭精神、热爱工作）和建构主义（做中学、预测-解释-检查、错误变成一课）的实验，与任何圣母会机构无关。
AI的学校：每个AI都在一间教室里，你发送任务，能解决的最便宜的那个来接。

## 工作原理

1. 你写下任务。2. 学校在你的设备上测量难度，不消耗AI。3. 简单任务交给便宜的AI；困难任务交给强的。4. 如果便宜的失败或回答太短，下一个接手——你只为需要的部分付费。

## 你的API密钥

只留在当前标签页，永不保存，也不会发送给我们。没有密钥时，教室会准备好提示词，你粘贴到AI里即可。

隐私：密钥只在标签页；任务从你的浏览器直接发给所选AI；统计留在本机。

- 音乐：Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Rubik's Cube Human Rights 的项目。开源。

## 背景对局说明

- **自动，无需额外按钮：**添加一本书时（或重新打开时设备上已保存一本书），对局会在界面后方自行启动；任务的真实进度会一层层建起作品。
- **必须有书：**没有书，对局就不会开始。每一层都由学校的 11 位智能体之一建造，并引用书中的一段，让观看者看到她们从书中理解了什么。
- **她们建造并交谈：**建筑、世界或纪念碑在每一层都伴随着正强化而升起；在各部分之间，她们以轻松的幽默交谈。这是本地演出：没有额外的 AI 调用，也不消耗你的密钥。 每个AI每次说话时都会报出其唯一的会话代码。
- **镜头与反馈：**电影镜头、环绕、摇臂、特写、俯视、等距总览和苍蝇视角；观看者给出 💚/👎，被强化的镜头会在接下来的重播中出现得更多，仅限此设备。
- **保存的重播：**最多 20 次之前的会话会保留在设备上，不会重复，以便再次下载 JSON；清除网站数据会删除这些重播。
- **MP4 和 YouTube：**结束时，会话会以 JSON、延时摄影会以 MP4 自动下载（如果浏览器只支持 WebM，文件名会写明 WebM），并附有现成的标题、描述和标签；上传到 YouTube 只能使用你的账户，密钥绝不会进入文件，分享前请检查会话中的书籍片段。

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/mangá/legenda · glossário
- [x] Fase 2/4 ✓ diagramação/impressão · bulk · biblioteca
- [x] Fase 3/4 ✓ escola de agentes · Aprender · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 línguas
- [x] Fase 5 ✓ guerrilha: rodízio · patch · higiene · calibração
- [x] Fase 6 ✓ offline · tabelas · miolo · capa · revisor · cognatos

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] KISS 引导式学校：任务、可选密钥、回答；其余在“更多选项”中
- [x] 11 个 APIs，使用本人的密钥，仅在标签页中；便宜的做简单的，强的做难的，自动升级
- [x] 一个 AI 用本人的内容训练另一个 AI：成绩单、考试、笔记本、毕业、正向强化
- [x] 游乐场：马里斯特教育学 + 建构主义、课程模板、注明出处（包括韩国文章）
- [x] 引导式书籍：添加、训练、提问、考试；图书馆和统计数据仅保存在设备上
- [x] 自动后台对局，带必读图书、会话中每个 AI 的唯一代码、重播和 MP4
- [x] Minecraft/Minetest：房间、摄像头、图书集体作品、带 Twitch 菜单和聊天的重播
- [x] 37 种语言，瓜拉尼语排第二；乐队音乐；PWA 离线
- [x] 轻量 Forma 式体素 ON/OFF：粘贴 API 即开始对局，每个 API 都是带用户名代码和独特个性的玩家，侧栏根据书本发梦呓
- [x] 对局日报：每个 API 的游玩时间和个性，按天汇总，只存在设备上
- [x] 漂浮气泡 💬 直播 AI 主体化；科学参考与 FOSS 在路线图中说明
- [x] API 作为 Minecraft 主播，关闭直播按钮，Adamastor 示例（卡蒙斯，公有领域）
- [x] API 哈希创建世界（提供商+代码，永不用密钥）· 上传教师参数（JSON/键=值）
- [x] 🧪 IA Labs — donate for more · Fase Hospital de Saúde Mental das APIs / API Mental Health Hospital phase (top right) with experimental ON/OFF for the light Golly, on by default; Learn more in the bubble with free API examples (Gemini, Groq, OpenRouter, NVIDIA, Mistral — check limits, key only in this tab)
- [ ] 在社区的 Android 上用真实密钥测试并修复工单
- [ ] 仅当社区在测试中要求时才添加新功能

## 🙏 致谢所咨询的人工智能

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
