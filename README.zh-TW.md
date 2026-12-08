# 智慧體教室

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**Anon，直接講重點：**打開[線上示範](https://gucras0.github.io/sala-de-agentes/)，用你的真金鑰在 Android 上測試——免註冊、免安裝，金鑰只留在這個分頁。壞了？開一張工單，寫明裝置和卡住的步驟。

**Windows · macOS · Linux (.deb) · openSUSE (.rpm):** [sala-de-agentes](desktop/README.md) — offline no aparelho.

[⛏️ 在 Minecraft 裡看 AI 們](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1)

📚 加入書籍 · 下一步引導選項: 🎓 用這些書訓練 · ❓ 詢問這些書 · 📝 書籍考試

KISS 引導介面：只有一條路，一步一步來 — 任務、可選金鑰、送出並看回答；其餘都在「更多選項」裡。
「更多選項」中的 AI 遊樂場：聖母會教育學（臨在、簡樸、家庭精神、熱愛工作）與建構主義（做中學、預測-解釋-查核、錯誤變成課程）的實驗，與聖母會機構無關。
AI的學校：每個AI都在一間教室裡，你傳送任務，能解決的最便宜的那個來接。

## 運作方式

1. 你寫下任務。2. 學校在你的裝置上測量難度，不消耗AI。3. 簡單任務交給便宜的AI；困難任務交給強的。4. 如果便宜的失敗或回答太短，下一個接手——你只為需要的部分付費。

## 你的API金鑰

只留在目前分頁，永不儲存，也不會傳送給我們。沒有金鑰時，教室會準備好提示詞，你貼到AI裡即可。

隱私：金鑰只在分頁；任務從你的瀏覽器直接傳給所選AI；統計留在本機。

- 音樂：Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Rubik's Cube Human Rights 的專案。開放原始碼。

## 背景對局，說明如下

- **自動啟動，無需額外按鈕：**加入一本書時（或以裝置上儲存的書重新開啟時），對局會自行在介面後方啟動；任務的實際進度會一層一層把作品建起來。
- **書為必填：**沒有書，對局就不會開始。每一層都由學校 11 位代理人中的一位建造，並引用書中的一段，讓觀看者看到她們從書中理解了什麼。
- **她們邊建造邊交談：**建築、世界或紀念碑會在每一層獲得正向增強而升起；在各部分之間，她們會以輕鬆幽默交談。這是本機演出：沒有額外的 AI 呼叫，也不會消耗你的金鑰。 每個 AI 每次說話時都會說出自己獨一無二的會話代碼。
- **鏡頭與回饋：**電影式鏡頭、環繞、搖臂、特寫、俯視、等距總覽與蒼蠅視角；觀看者給出 💚/👎，受增強的鏡頭會在之後的重播中更常出現，且僅限於此裝置。
- **已儲存的重播：**裝置上最多保留先前 20 個工作階段，不會重複，可再次下載 JSON；清除網站資料會刪除這些重播。
- **MP4 與 YouTube：**結束時，工作階段會自動以 JSON 下載，縮時影片則以 MP4 下載（若瀏覽器只支援 WebM，檔名會寫 WebM），並附上準備好的標題、說明與標籤；上傳到 YouTube 只會在你的帳戶進行，金鑰絕不會進入檔案，分享前請檢查工作階段中的書籍片段。

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/mangá/legenda · glossário
- [x] Fase 2/4 ✓ diagramação/impressão · bulk · biblioteca
- [x] Fase 3/4 ✓ escola de agentes · Aprender · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 línguas
- [x] Fase 5 ✓ guerrilha: rodízio · patch · higiene · calibração
- [x] Fase 6 ✓ offline · tabelas · miolo · capa · revisor · cognatos

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] KISS 引導式學校：任務、選用金鑰、回答；其餘在「更多選項」
- [x] 11 個 API，使用本人的金鑰，只留在分頁中；弱的做簡單的、強的做難的，自動升級
- [x] 一個 AI 用本人的內容訓練另一個：成績單、考試、筆記本、畢業、正向強化
- [x] Playground：聖母昆仲會教學法＋建構主義、課程範本、引用來源（包括韓文文章）
- [x] 引導式書籍：新增、訓練、提問、考試；圖書館與統計只存在裝置上
- [x] 自動背景對局，附必讀書籍、每位 AI 在工作階段中有唯一代碼、重播與 MP4
- [x] Minecraft/Minetest：房間、攝影機、書籍集體作品、附 Twitch 選單與聊天的重播
- [x] 37 種語言，瓜拉尼語第二；樂團音樂；PWA 離線
- [x] 輕量 Forma 式體素 ON/OFF：貼上 API 即開始對局，每個 API 都是帶使用者代碼和獨特個性的玩家，側欄根據書本說夢話
- [x] 對局日報：每個 API 的遊玩時間和個性，按天彙總，只存在裝置上
- [x] 漂浮氣泡 💬 直播 AI 主體化；科學參考與 FOSS 在路線圖中說明
- [x] API 作為 Minecraft 實況主，關閉直播按鈕，Adamastor 範例（卡蒙斯，公有領域）
- [x] API 雜湊創建世界（提供商+代碼，永不用金鑰）· 上傳教師參數（JSON/鍵=值）
- [x] 🧪 IA Labs — donate for more · Fase Hospital de Saúde Mental das APIs / API Mental Health Hospital phase (top right) with experimental ON/OFF for the light Golly, on by default; Learn more in the bubble with free API examples (Gemini, Groq, OpenRouter, NVIDIA, Mistral — check limits, key only in this tab)
- [ ] 在社群的 Android 上用真實金鑰測試並修正工單
- [ ] 只有社群在測試中要求，才新增功能

## 🙏 致謝所諮詢的人工智慧

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
