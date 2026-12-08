# 에이전트 교실

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**Anon, 바로 본론으로:** [라이브 데모](https://gucras0.github.io/sala-de-agentes/)를 열고 진짜 키로 Android에서 테스트해 — 가입 없음, 설치 없음, 키는 이 탭에만 남아. 깨졌어? 기기와 멈춘 단계를 적어 티켓을 열어.

**Windows · macOS · Linux (.deb) · openSUSE (.rpm):** [sala-de-agentes](desktop/README.md) — offline no aparelho.

[⛏️ Minecraft에서 AI 보기](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1)

📚 책 추가 · 다음 안내 옵션: 🎓 이 책으로 훈련하기 · ❓ 책에 대해 질문하기 · 📝 책 시험

안내형 KISS 인터페이스: 길은 하나뿐, 단계별로 — 작업, 선택 키, 보내고 답 보기; 나머지는 추가 옵션에 있습니다.
더 많은 옵션의 AI 놀이터: 마리스트 교육학(현존, 단순함, 가족 정신, 일에 대한 사랑)과 구성주의(하면서 배우기, 예측-설명-확인, 실수가 수업이 된다) 실험, 마리스트 기관과는 관련이 없습니다.
AI 학교: 각자 교실에 있고, 당신이 과제를 보내면 해결할 수 있는 가장 저렴한 AI가 맡습니다.

## 작동 방식

1. 과제를 씁니다. 2. 학교가 기기에서 난이도를 측정합니다. AI를 쓰지 않습니다. 3. 쉬운 과제는 저렴한 AI로, 어려운 과제는 강력한 AI로 갑니다. 4. 저렴한 AI가 실패하거나 답이 너무 짧으면 다음이 맡습니다 — 필요한 만큼만 지불합니다.

## 내 API 키

이 탭에만 머물며, 저장되거나 우리에게 전송되지 않습니다. 키가 없으면 교실이 프롬프트를 만들어 AI에 붙여넣을 수 있게 합니다.

개인정보: 키는 탭에만; 과제는 브라우저에서 선택한 AI로 직접 전송; 통계는 기기에 남습니다.

- 음악: Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Rubik's Cube Human Rights 프로젝트. 오픈 소스.

## 배경 경기, 설명

- **자동, 추가 버튼 없음:** 책을 추가하면(또는 기기에 저장된 책으로 다시 열면) 경기가 인터페이스 뒤에서 저절로 켜집니다. 작업의 실제 진행 상황이 작품을 한 층씩 쌓아 올립니다.
- **책 필수:** 책이 없으면 경기가 시작되지 않습니다. 각 층은 학교의 에이전트 11명 중 한 명이 만들며 책의 한 대목을 인용하므로, 시청자는 그녀들이 책에서 무엇을 이해했는지 볼 수 있습니다.
- **그녀들은 만들고 대화합니다:** 건물, 세계 또는 기념물이 각 층마다 긍정적 강화를 받으며 솟아오릅니다. 부분과 부분 사이에서는 가벼운 유머로 대화합니다. 이는 로컬 연출입니다. 추가 AI 호출도 없고 키 사용량도 들지 않습니다. 각 AI는 말할 때마다 자신의 고유한 세션 코드를 말합니다.
- **카메라와 피드백:** 영화 같은 샷, 궤도, 크레인, 클로즈업, 위에서 본 뷰, 등각 투영 개요, 파리 시점; 시청자가 💚/👎를 주면 강화된 샷이 다음 다시보기에 더 자주 나타나며, 이는 이 기기에서만 적용됩니다.
- **저장된 다시보기:** 이전 세션이 최대 20개까지 기기에 중복 없이 남아 있어 JSON을 다시 다운로드할 수 있습니다. 사이트 데이터를 지우면 다시보기가 삭제됩니다.
- **MP4 및 YouTube:** 끝나면 세션이 JSON으로, 타임랩스가 MP4로 자동 다운로드되며(브라우저가 WebM만 지원하면 파일 이름에 WebM이라고 표시됩니다), 제목, 설명, 태그가 준비되어 있습니다. YouTube 업로드는 본인 계정에서만 이루어지고, 키는 파일에 절대 들어가지 않으며, 공유하기 전에 세션 속 책 대목을 확인하세요.

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/mangá/legenda · glossário
- [x] Fase 2/4 ✓ diagramação/impressão · bulk · biblioteca
- [x] Fase 3/4 ✓ escola de agentes · Aprender · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 línguas
- [x] Fase 5 ✓ guerrilha: rodízio · patch · higiene · calibração
- [x] Fase 6 ✓ offline · tabelas · miolo · capa · revisor · cognatos

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] KISS 안내 학교: 과제, 선택형 키, 답변; 나머지는 ‘추가 옵션’에
- [x] 본인의 키로 쓰는 API 11개, 탭에만 보관; 약한 쪽엔 쉽게, 강한 쪽엔 어렵게, 자동 단계 상승
- [x] 한 AI가 본인의 콘텐츠로 다른 AI를 훈련: 성적표, 시험, 노트, 졸업, 긍정 강화
- [x] Playground: 마리스트 교육학 + 구성주의, 수업 템플릿, 인용 출처(한국어 논문 포함)
- [x] 안내 도서: 추가, 훈련, 질문, 시험; 도서관과 통계는 기기에만
- [x] 필수 도서가 있는 자동 백그라운드 경기, 세션 내 AI별 고유 코드, 리플레이와 MP4
- [x] Minecraft/Minetest: 방, 카메라, 책으로 만드는 공동 작품, Twitch 메뉴와 채팅이 있는 리플레이
- [x] 37개 언어, 과라니어 두 번째; 밴드 음악; PWA 오프라인
- [x] 가벼운 Forma식 복셀 ON/OFF: API를 붙여넣으면 경기 시작, 각 API는 사용자 코드와 고유한 성격을 가진 선수, 측면 패널이 책으로 헛소리를 한다
- [x] 경기 일일 기록: API별 플레이 시간과 성격, 날짜별로 합산해 기기에만 저장
- [x] 떠다니는 버블 💬 주체화하는 AI 스트리밍; 과학 참고문헌과 FOSS는 로드맵에 설명
- [x] Minecraft 스트리머로서의 API, 스트림 끄기 버튼, Adamastor 예시 (카몽이스, 퍼블릭 도메인)
- [x] API 해시가 세계를 만든다 (제공자+코드, 키는 절대 아님) · 교사 매개변수 업로드 (JSON/키=값)
- [x] 🧪 IA Labs — donate for more · Fase Hospital de Saúde Mental das APIs / API Mental Health Hospital phase (top right) with experimental ON/OFF for the light Golly, on by default; Learn more in the bubble with free API examples (Gemini, Groq, OpenRouter, NVIDIA, Mistral — check limits, key only in this tab)
- [ ] 커뮤니티 Android에서 실제 키로 테스트하고 티켓 수정
- [ ] 새 기능은 커뮤니티가 테스트에서 요청할 때만

## 🙏 상담한 AI에 대한 감사

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
