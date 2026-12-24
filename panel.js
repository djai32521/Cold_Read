// 가상의 패널 3명 + 규칙 기반 원고 분석(키 없이 동작)
window.PANEL = {
  exec: { ko: { name: "강서진", role: "임원", desc: "비용과 실행 계획을 따집니다" }, en: { name: "Jin Kang", role: "Executive", desc: "Presses on cost and execution" }, look: { skin: "#e9bd98", hair: "#3a3440", suit: "#3e5a86", shirt: "#f3f1ec", x: 160, glasses: 1, style: "short", voice: [0.85, 1] } },
  investor: { ko: { name: "윤하람", role: "투자자", desc: "시장과 근거를 의심합니다" }, en: { name: "Haram Yoon", role: "Investor", desc: "Doubts the market and the proof" }, look: { skin: "#f0c9a8", hair: "#6b3f2a", suit: "#7a3b52", shirt: "#f6e7d8", x: 400, style: "bob", voice: [1.05, 1.08] } },
  coach: { ko: { name: "모은결", role: "스피치 코치", desc: "말투와 문장을 다듬습니다" }, en: { name: "Eun Mo", role: "Speech coach", desc: "Tunes delivery and wording" }, look: { skin: "#d9a57d", hair: "#22202a", suit: "#3f7a68", shirt: "#f0b94b", x: 640, style: "bun", voice: [1.15, 0.98] } },
};
// 유형별 반박. {w} = 걸린 표현
window.LINES = {
  ko: {
    exec: { claim: "‘{w}’라고 하셨는데, 경쟁 대안과 직접 비교한 결과가 있습니까?", number: "‘{w}’는 어느 기간, 어떤 기준으로 잰 숫자입니까?", vague: "‘{w}’는 얼마나입니까? 예산을 잡으려면 숫자가 필요합니다.", hedge: "‘{w}’라고 하시면 확신이 없어 보입니다. 하겠다는 겁니까, 검토 중이라는 겁니까?", long: "문장이 길어서 핵심을 놓쳤습니다. 한 문장으로 줄이면 무엇입니까?", jargon: "‘{w}’를 현업 담당자가 바로 이해할 말로 바꿔 주시겠습니까?", noask: "그래서 저희가 오늘 무엇을 결정해야 합니까?", nonum: "규모를 알 수 있는 숫자가 하나도 없습니다. 비용은 얼마입니까?", greet: "인사는 충분합니다. 이 발표가 제 시간을 쓸 이유부터 말씀해 주시겠습니까?" },
    investor: { claim: "‘{w}’, 이런 말은 매주 듣습니다. 무엇을 보면 믿을 수 있습니까?", number: "‘{w}’의 출처가 어디입니까? 직접 측정하신 건가요?", vague: "‘{w}’라는 말로는 시장 크기를 판단할 수 없습니다. 고객이 몇 명입니까?", hedge: "‘{w}’라는 표현이 걸립니다. 스스로는 확신하십니까?", long: "잠깐만요. 방금 문장에서 돈이 되는 부분은 어디입니까?", jargon: "‘{w}’를 빼고 설명해도 같은 사업입니까?", noask: "얼마가 필요하고, 그 돈으로 언제까지 무엇을 증명하실 겁니까?", nonum: "숫자가 없네요. 지금까지 돈을 낸 고객은 몇 명입니까?", greet: "첫 문장에서 고객의 문제가 보이지 않습니다. 누가, 얼마나 아파합니까?" },
    coach: { claim: "‘{w}’는 듣는 사람이 방어하게 만드는 말이에요. 대신 보여 줄 장면이 있을까요?", number: "‘{w}’가 휙 지나갔어요. 청중이 느낄 수 있는 크기로 바꿔 말하면요?", vague: "‘{w}’를 들으면 머릿속에 그림이 안 그려져요. 구체적인 예를 하나만 들어 주세요.", hedge: "‘{w}’가 문장의 힘을 빼고 있어요. 그 말을 빼고 다시 한번 해 볼까요?", long: "여기서 숨이 찼을 거예요. 이 문장을 두 번에 나눠 말해 보시겠어요?", jargon: "‘{w}’를 처음 듣는 사람에게는 어떻게 말하시겠어요?", noask: "마지막에 청중이 무엇을 하길 바라나요? 한 문장으로 말해 주세요.", nonum: "청중이 기억할 숫자 하나만 고른다면 무엇인가요?", greet: "인사 대신 질문이나 장면으로 시작하면 어떨까요? 첫 문장을 다시 해 보세요." },
  },
  en: {
    exec: { claim: "You said “{w}”. Have you compared it head to head with the alternatives?", number: "“{w}” — over what period, measured how?", vague: "How much is “{w}”? I need a number to set a budget.", hedge: "“{w}” sounds unsure. Are you doing this or considering it?", long: "I lost the point in that sentence. What is it in ten words?", jargon: "Can you replace “{w}” with something my operations team would say?", noask: "So what exactly do you need us to decide today?", nonum: "There isn't a single number here. What does it cost?", greet: "Thanks for the welcome. Why is this worth my time?" },
    investor: { claim: "I hear “{w}” every week. What would make me believe it?", number: "Where does “{w}” come from? Did you measure it yourself?", vague: "“{w}” tells me nothing about market size. How many customers?", hedge: "“{w}” worries me. Are you convinced yourself?", long: "Hold on. Which part of that sentence makes money?", jargon: "Is it still the same business if you drop “{w}”?", noask: "How much do you need, and what will it prove by when?", nonum: "No numbers. How many customers have paid you?", greet: "I can't see the customer's problem yet. Who hurts, and how badly?" },
    coach: { claim: "“{w}” puts people on the defensive. Is there a scene you could show instead?", number: "“{w}” flew past. How would you make that size feel real?", vague: "I can't picture “{w}”. Give me one concrete example.", hedge: "“{w}” drains the sentence. Try it again without that word?", long: "You must be out of breath. Can you say that in two sentences?", jargon: "How would you say “{w}” to someone hearing it for the first time?", noask: "What do you want the audience to do? Say it in one sentence.", nonum: "If they remember one number, which should it be?", greet: "What if you opened with a question or a scene? Try the first line again." },
  },
};
window.HINTS = {
  ko: { claim: "비교 대상 + 측정한 결과 + 한계를 한 문장씩", number: "기간, 표본, 재는 방법을 붙이세요", vague: "가장 최근 사례 하나를 숫자와 함께", hedge: "‘~합니다’로 끝내고 기한을 붙이세요", long: "주어와 결론만 남겨 먼저 말하세요", jargon: "고객이 실제로 하는 행동으로 풀어 쓰세요", noask: "금액(또는 행동) + 기한 + 그 결과", nonum: "고객 수, 시간, 비용 중 하나를 고르세요", greet: "고객이 겪는 장면 하나로 시작하세요" },
  en: { claim: "Comparison + measured result + a limit, one line each", number: "Add the period, sample and method", vague: "Use your most recent case, with a number", hedge: "End firmly and attach a date", long: "Say only subject and conclusion first", jargon: "Describe what the customer actually does", noask: "Amount (or action) + date + outcome", nonum: "Pick one: customers, hours or cost", greet: "Start with one scene from a customer's day" },
};
const RX = {
  ko: {
    claim: /(세계 최고|업계 최고|최고의|최초의?|유일한|완벽(?:한|하게)|압도적(?:인|으로)|혁신적(?:인|으로)|무조건|누구나|100%)/,
    number: /(\d[\d,.]*\s?(?:%|퍼센트|배|억 ?원?|만 ?(?:명|원|개|건)?|천 ?(?:명|원|개|건)|명|원|건|시간|분))/,
    sourced: /(기준|조사|자료|출처|측정|따르면|동안|대비|직접 센|설문|근거)/,
    vague: /(수많은|많은|다양한|여러 가지|상당히|굉장히|엄청난?|크게|빠르게|조만간|효율적으로|대폭)/,
    hedge: /(것 같습니다|것 같아요|아마도?|사실은?|그냥|일단|솔직히|약간|정말|매우|어떻게 보면)/,
    jargon: /(시너지|패러다임|레버리지|온보딩|파이프라인|에코시스템|옴니채널|버티컬|디지털 전환|고도화)/,
    greet: /^(안녕하세요|안녕하십니까|반갑습니다|오늘 이 자리)/,
    ask: /(부탁|요청|필요합니다|투자|승인|결정해|신청|참여해|함께해|제안합니다|주십시오|주세요)/,
    why: /(때문|왜냐|이유|덕분|그래서|따라서|므로|니까)/, next: /(까지|다음|계획|하겠습니다|예정|먼저|달 안|주 안|만약|경우|조건)/,
    fillers: /(음+|어+|그+|저기|막|이제|약간|뭐랄까)(?=\s|$)/g,
  },
  en: {
    claim: /\b(the best|world-class|the first|the only|perfect(?:ly)?|revolutionary|everyone|always|never|guaranteed?|100%)/i,
    number: /(\$?\d[\d,.]*\s?(?:%|percent|x|times|million|billion|thousand|users|customers|hours|minutes|dollars)?)/i,
    sourced: /\b(according|survey|measured|source|study|based on|compared|during|counted)\b/i,
    vague: /\b(many|various|a lot of|significant(?:ly)?|huge|greatly|quickly|soon|efficiently|numerous)\b/i,
    hedge: /\b(I think|maybe|probably|kind of|sort of|actually|basically|just|really|very|honestly)\b/i,
    jargon: /\b(synergy|paradigm|leverage|onboarding|pipeline|ecosystem|omnichannel|vertical|digital transformation)\b/i,
    greet: /^(hello|hi|good (?:morning|afternoon|evening)|thank you for)/i,
    ask: /\b(we need|we ask|asking|invest|approve|decide|sign up|join us|please|request|propose)\b/i,
    why: /\b(because|since|so that|therefore|reason|due to)\b/i, next: /\b(by|next|plan|will|first|if|within|until)\b/i,
    fillers: /\b(um+|uh+|er+|like|you know)\b/gi,
  },
};
// '{w}' 뒤 조사를 받침에 맞춘다: ‘수많은’는 → ‘수많은’은
function fill(tpl, w) {
  const c = w.charCodeAt(w.length - 1), jong = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0, J = { 는: "은", 를: "을", 가: "이", 라: "이라" };
  return tpl.replace(/\{w\}(’)(는|를|가|라(?=고|는))?/g, (_, q, j) => w + q + (j ? (jong ? J[j] : j) : "")).replace("{w}", w);
}
window.CR = {
  RX,
  split(txt) {
    const out = [];
    for (const m of txt.matchAll(/[^\n.!?。]+(?:[.!?。](?=\d)[^\n.!?。]*)*[.!?。]*["”’)]*/g)) {
      const s = m[0].trim(); if (s.length > 1) out.push({ s, at: m.index + m[0].indexOf(s) });
    }
    return out;
  },
  units: (s, lang) => lang === "ko" ? s.replace(/[\s.,!?·"'“”‘’()]/g, "").length : (s.match(/[\w$%'’-]+/g) || []).length,
  issues(s, i, all, lang) {
    const R = RX[lang], out = [], add = (type, w, weight) => out.push({ type, w, weight });
    let m;
    if (i === 0 && (m = s.match(R.greet))) add("greet", m[1], 2);
    if ((m = s.match(R.claim))) add("claim", m[1], 5);
    if ((m = s.match(R.number)) && !R.sourced.test(s) && !(R.ask.test(s))) add("number", m[1].trim(), 4);
    if ((m = s.match(R.vague))) add("vague", m[1], 3);
    if ((m = s.match(R.jargon))) add("jargon", m[1], 3);
    if ((m = s.match(R.hedge))) add("hedge", m[1], 2);
    if (CR.units(s, lang) > (lang === "ko" ? 58 : 26)) add("long", "", 3);
    if (i === all.length - 1) {
      const tail = all.slice(-2).join(" "), txt = all.join(" ");
      if (!R.ask.test(tail)) add("noask", "", 6);
      if (!/\d/.test(txt)) add("nonum", "", 4);
    }
    return out;
  },
  // 압박 강도만큼 반박 지점을 고르고 패널에게 나눠 준다
  plan(sents, lang, who, level) {
    const pref = { claim: "investor", number: "investor", vague: "exec", jargon: "exec", hedge: "coach", long: "coach", greet: "coach", noask: "exec", nonum: "investor" };
    const max = [0, 2, 3, 5][level], cand = [];
    sents.forEach((s, i) => { const is = CR.issues(s, i, sents, lang).sort((a, b) => b.weight - a.weight)[0]; if (is) cand.push({ i, ...is }); });
    const pickd = cand.sort((a, b) => b.weight - a.weight || a.i - b.i).slice(0, max).sort((a, b) => a.i - b.i);
    const load = {}; let last = null;
    return pickd.map((c) => {
      const order = [...who].sort((a, b) => ((a === last) - (b === last)) || ((load[a] || 0) - (load[b] || 0)) || ((b === pref[c.type]) - (a === pref[c.type])));
      const p = who.includes(pref[c.type]) && pref[c.type] !== last ? pref[c.type] : order[0];
      load[p] = (load[p] || 0) + 1; last = p;
      return { i: c.i, who: p, q: fill(LINES[lang][p][c.type], c.w), hint: HINTS[lang][c.type], src: "rule" };
    });
  },
  judge(a, lang) {
    const R = RX[lang], n = CR.units(a, lang), ok = {
      evi: /\d/.test(a) || R.sourced.test(a), why: R.why.test(a), next: R.next.test(a),
      short: lang === "ko" ? n >= 15 && n <= 130 : n >= 8 && n <= 60, sure: !R.hedge.test(a),
    };
    const score = 15 + (ok.evi ? 28 : 0) + (ok.why ? 18 : 0) + (ok.next ? 17 : 0) + (ok.short ? 14 : 0) + (ok.sure ? 8 : 0);
    return { score: n < 4 ? 10 : score, ok };
  },
  polish(s, lang) {
    const out = [], R = RX[lang];
    const tidy = (x) => { x = x.replace(/\s{2,}/g, " ").replace(/\s+([,.!?])/g, "$1").replace(/^[,\s]+/, "").trim(); return lang === "en" ? x.replace(/^[a-z]/, (c) => c.toUpperCase()) : x; };
    const trim = lang === "ko"
      ? tidy(s.replace(/(아마도?|사실은?|그냥|일단|솔직히|약간|정말|매우|상당히|굉장히|무조건)(?=[\s,])[, ]*/g, "").replace(/([가-힣]) 것 같(?:습니다|아요)/g, (m, c) => c === "을" ? "습니다" : (c.charCodeAt(0) - 0xac00) % 28 === 8 ? String.fromCharCode(c.charCodeAt(0) + 9) + "니다" : m))
      : tidy(s.replace(/\b(I think|maybe|probably|kind of|sort of|actually|basically|just|really|very|honestly)\b,? ?/gi, ""));
    if (trim !== s) out.push({ k: "trim", text: trim });
    const base = trim;
    const sp = lang === "ko"
      ? base.replace(/(했|있|됐|었|았)(?:고|으며), /, "$1습니다. ").replace(/(하고|하며), /, "합니다. ").replace(/(되고|되며), /, "됩니다. ").replace(/(이고|이며), /, "입니다. ")
      : base.replace(/, (?:and|so|but) (\w)/, (_, c) => ". " + c.toUpperCase());
    if (sp !== base && CR.units(s, lang) > (lang === "ko" ? 30 : 14)) out.push({ k: "split", text: sp });
    const J = lang === "ko" ? { 온보딩: "첫 사용 안내", 파이프라인: "작업 흐름", 시너지: "함께 낼 효과", 레버리지: "활용", 고도화: "개선", "디지털 전환": "업무 전산화" } : { onboarding: "first-time setup", pipeline: "workflow", leverage: "use", synergy: "combined effect", ecosystem: "network" };
    let pl = base; for (const [a, b] of Object.entries(J)) pl = pl.replace(new RegExp(a, "gi"), b);
    if (pl !== base) out.push({ k: "plain", text: pl });
    if (R.number.test(s) && !R.sourced.test(s) && !R.ask.test(s)) out.push({ k: "source", text: base.replace(/([.!?]?)$/, I18N[lang].srcSlot + "$1") });
    return out;
  },
};
