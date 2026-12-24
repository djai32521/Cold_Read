# 콜드 리드 (Cold Read)

> **Google AI Studio · Gemini API**로 만든 무료 AI 발표 리허설 코치
> 원고를 붙여 넣고 가상의 임원·투자자·스피치 코치 앞에서 읽어 보세요. 약한 문장에서 반박이 들어오고, 내 답을 채점하고, 문장을 다듬어 줍니다.

**🔗 바로 사용:** https://djai32521.github.io/Cold_Read/
**🧪 예시 모드(API 키 불필요):** https://djai32521.github.io/Cold_Read/?demo

![발표 중 투자자가 반박하는 화면](docs/objection_ko.png)

## 주요 기능

| 기능 | 설명 |
|---|---|
| 🎤 프롬프터 | 원고를 문장 단위로 크게 보여 주고 권장 속도에 맞춰 글자가 밝아짐. Space·→ 또는 자동 넘김 |
| 🧑‍⚖️ 패널 3명 | 임원·투자자·스피치 코치를 골라 앉히기. 신뢰도에 따라 표정과 막대가 변함 |
| ⚡ 반박 | 과장, 출처 없는 숫자, 모호한 말, 긴 문장, 요청 없는 마무리를 찾아 발표 도중에 질문 |
| 📝 답변 채점 | 숫자·이유·다음 행동·길이·말투 다섯 항목. 점수가 낮으면 한 번 더 물음 |
| ✍️ 문장 다듬기 | 걸리는 표현 표시, 고친 안 비교, 클릭 한 번으로 원고에 반영·되돌리기 |
| 📊 리포트 | 문장별 속도 그래프, 네 가지 점수, 고칠 점, 지난 리허설과 비교, `.md` 저장 |
| 🎙 마이크(선택) | 브라우저 음성 인식을 지원하면 읽은 만큼 자동 진행, 군더더기 횟수 집계 |
| 📱 모바일 · 🌐 한/영 | 반응형 화면, `?lang=en` |

## 세 가지 모드

- **기본 모드(키 없음):** 브라우저 안의 규칙으로 원고를 분석합니다. 내 원고로 모든 흐름을 쓸 수 있습니다.
- **Gemini 모드(내 키):** 원고 전체를 읽고 패널별 반박, 답변 평가, 문장 제안, 총평을 만듭니다.
- **예시 모드(`?demo`):** 가상의 회사 원고와 **사전에 준비한 예시 응답**을 보여 줍니다. 실시간 AI 생성이 아닙니다.

## 사용 방법

1. 오른쪽 **원고** 탭에 발표문을 붙여 넣거나 `.txt`·`.md` 파일을 엽니다.
2. 패널, 압박 강도, 제한 시간을 고르고 **리허설 시작**.
3. 문장을 소리 내어 읽고 Space로 넘깁니다. 반박이 오면 짧게 답합니다.
4. 리포트를 보고 **문장 다듬기**에서 고친 뒤 다시 연습합니다.
5. Gemini를 쓰려면 [Google AI Studio](https://aistudio.google.com/apikey)에서 키를 발급해 **API 키**에 붙여 넣습니다. 기본 모델은 `gemini-4-neon`이고 `gemini-4-carbon`, `gemini-helium`, 직접 입력도 고를 수 있습니다.

## 핵심 코드 — 반박을 문장 번호와 함께 받기

```js
const schema = { type: "OBJECT", required: ["objections"], properties: { objections: { type: "ARRAY", items: {
  type: "OBJECT", required: ["sentence", "who", "objection", "hint"],
  properties: {
    sentence:  { type: "INTEGER" },                       // 몇 번째 문장에서 끼어들지
    who:       { type: "STRING", enum: ["exec", "investor", "coach"] },
    objection: { type: "STRING" },
    hint:      { type: "STRING" } } } } } };
```

시작할 때 한 번만 호출해 반박 지점을 받아 두므로, 발표 중에는 기다리지 않습니다.

## 로컬 실행

```bash
git clone https://github.com/djai32521/Cold_Read.git
cd Cold_Read
npx serve .
```

## 파일 구조

```
index.html   화면 구조 + SEO
app.js       리허설 진행, 패널 그림(SVG), Gemini 호출, 마이크, 리포트
panel.js     패널 3명, 규칙 분석·채점·다듬기
demo.js      예시 원고와 사전 준비된 응답
i18n.js      한국어/영어 문구
styles.css   스타일
```

## 알아 두기

- 점수는 연습용 참고값입니다. 실제 발표 평가를 대신하지 않습니다.
- 원고, API 키, 최근 점수는 브라우저 localStorage에만 저장됩니다. 키를 넣으면 원고와 답변이 Google Gemini API로 전송됩니다. 마이크 음성 인식은 브라우저의 인식 서비스를 사용합니다.
- 패널은 모두 가상의 인물입니다.

## 시리즈: AI Studio 신작 10선

첫 번째 앱입니다. 다른 앱은 [GitHub 프로필](https://github.com/djai32521)에서 확인하세요.

## 라이선스

MIT

---

### English

**Cold Read** is a free presentation rehearsal coach. Paste a script, seat a fictional executive, investor and speech coach, and read one line at a time. They interrupt at weak lines, score your answers and suggest rewrites, then you get a pace chart and a report. It works without an API key using in-browser rules; add your own Gemini key for objections and feedback based on your whole script. `?demo` shows prepared example responses, not live AI output.
