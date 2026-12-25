/* 콜드 리드 — Google AI Studio(Gemini API) 발표 리허설 코치
 * 서버 없이 브라우저에서 동작. 키가 없으면 panel.js의 규칙 분석, 키가 있으면 Gemini 구조화 출력을 쓴다. */
(() => {
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const API = "https://generativelanguage.googleapis.com/v1beta/models/";
const Q = new URLSearchParams(location.search), DEMO = Q.has("demo");
const LS = { get: (k, d) => localStorage.getItem("coldread." + k) ?? d, set: (k, v) => localStorage.setItem("coldread." + k, v) };
const st = { lang: Q.get("lang") || LS.get("lang", "ko"), key: LS.get("key", ""), model: LS.get("model", "gemini-4-neon"), sound: LS.get("sound", "on") === "on", who: ["exec", "investor", "coach"] };
if (!I18N[st.lang]) st.lang = "ko";
const t = (k, v = {}) => String(I18N[st.lang][k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const dur = (s) => { s = Math.round(s); return (s >= 60 ? Math.floor(s / 60) + t("min") + " " : "") + (s % 60) + t("sec").trim(); };
const toast = (m) => { const e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove("on"), 3200); };
const useAI = () => !DEMO && !!st.key;
const TARGET = () => st.lang === "ko" ? { v: 320, lo: 260, hi: 380 } : { v: 145, lo: 120, hi: 170 };

/* ---------- Gemini ---------- */
async function gemini(prompt, schema, temperature = 0.7) {
  const ctl = new AbortController(), h = setTimeout(() => ctl.abort(), 45000);
  try {
    const r = await fetch(API + encodeURIComponent(st.model) + ":generateContent", { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", "x-goog-api-key": st.key },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature, responseMimeType: "application/json", responseSchema: schema } }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error?.message || r.statusText);
    return JSON.parse(j.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "");
  } finally { clearTimeout(h); }
}
const S = { type: "STRING" }, I = { type: "INTEGER" }, A = (items) => ({ type: "ARRAY", items }), O = (properties) => ({ type: "OBJECT", properties, required: Object.keys(properties) });
const LANGN = () => st.lang === "ko" ? "한국어" : "English";
const cast = () => st.who.map((w) => `${w}: ${PANEL[w][st.lang].name}, ${PANEL[w][st.lang].role} — ${PANEL[w][st.lang].desc}`).join("\n");
const numbered = (a) => a.map((s, i) => `${i}: ${s}`).join("\n");
const ask = {
  plan: (s, n) => gemini(`You simulate a fictional rehearsal panel. Read the numbered script and choose the ${n} sentences most likely to be challenged. Each objection must quote or refer to that exact sentence, be one or two short spoken sentences, and match the panelist. Never invent facts about the speaker.\nPanel:\n${cast()}\nWrite in ${LANGN()}. hint = how to build an answer, max 15 words.\n<script>\n${numbered(s)}\n</script>`,
    O({ objections: A(O({ sentence: I, who: { type: "STRING", enum: st.who }, objection: S, hint: S })) })),
  judge: (it, s, a) => gemini(`You are ${PANEL[it.who][st.lang].name}, ${PANEL[it.who][st.lang].role}. You asked: "${it.q}" about the sentence: "${s}". Judge the answer for evidence, reasoning, next step and brevity. score 0-100. verdict: one spoken sentence. better: a stronger answer using ONLY facts in the script or answer; put [placeholders] where a fact is missing. Write in ${LANGN()}.\n<script>\n${run.sents.join(" ")}\n</script>\n<answer>\n${a}\n</answer>`, O({ score: I, verdict: S, better: S }), 0.4),
  polish: (s, all) => gemini(`Rewrite one sentence of a spoken presentation three different ways. Keep the facts, do not add numbers or claims; use [placeholders] for missing evidence. label: max 5 words. why: max 15 words. Write in ${LANGN()}.\n<script>\n${all.join(" ")}\n</script>\n<sentence>${s}</sentence>`, O({ variants: A(O({ label: S, text: S, why: S })) })),
  report: (d) => gemini(`You are a speech coach. From this rehearsal data write a debrief in ${LANGN()}: head (one sentence), good (2-3 items), fix (2-3 items citing sentence numbers starting at 1), next (one hard question to prepare). Only use the data.\n${JSON.stringify(d)}`, O({ head: S, good: A(S), fix: A(S), next: S }), 0.5),
};

/* ---------- 소리 ---------- */
let ac; const beep = (f = 520, d = 0.12, g = 0.05, w = "triangle") => {
  if (!st.sound) return;
  try { ac ??= new AudioContext(); const o = ac.createOscillator(), v = ac.createGain(); o.type = w; o.frequency.value = f; v.gain.setValueAtTime(g, ac.currentTime); v.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d); o.connect(v).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch {}
};
function speak(txt, who) {
  if (!$("#ttsChk").checked || !st.sound || !window.speechSynthesis) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = st.lang === "ko" ? "ko-KR" : "en-US"; [u.pitch, u.rate] = PANEL[who].look.voice; speechSynthesis.speak(u);
}

/* ---------- 패널 그림 ---------- */
const trust = { exec: 50, investor: 50, coach: 50 }; let talker = null, talkEnd = 0;
function drawPanel() {
  const seat = (id) => {
    const L = PANEL[id].look, x = L.x;
    const hair = L.style === "short" ? `<path d="M${x - 45} 128q-6-60 45-62 52 2 45 62l-9-22q-34 6-60-14-12 14-21 36z" fill="${L.hair}"/>`
      : L.style === "bob" ? `<path d="M${x - 52} 176q-12-112 52-112t52 112h-18l2-62q-30 0-46-20-10 18-28 22l2 60z" fill="${L.hair}"/>`
      : `<circle cx="${x}" cy="58" r="19" fill="${L.hair}"/><path d="M${x - 46} 130q-4-62 46-62t46 62q-8-28-46-30-38 2-46 30z" fill="${L.hair}"/>`;
    const back = L.style === "bob" ? `<path d="M${x - 50} 178q-8-108 50-108t50 108z" fill="${L.hair}"/>` : "";
    return `<g id="p_${id}" class="pp">${`<ellipse class="spot" cx="${x}" cy="150" rx="108" ry="130" fill="url(#sp)"/>`}
      <g class="body">${back}<path d="M${x - 92} 300q2-92 62-100h60q60 8 62 100z" fill="${L.suit}"/><path d="M${x - 22} 198l22 44 22-44z" fill="${L.shirt}"/><path d="M${x - 24} 196l-12 14 24 44 12-14zM${x + 24} 196l12 14-24 44-12-14z" fill="#0002"/>
      <rect x="${x - 15}" y="170" width="30" height="34" rx="12" fill="${L.skin}"/><path d="M${x - 15} 186q15 12 30 0v6q-15 12-30 0z" fill="#0002"/>
      <g class="head"><circle cx="${x - 43}" cy="134" r="9" fill="${L.skin}"/><circle cx="${x + 43}" cy="134" r="9" fill="${L.skin}"/><path d="M${x - 42} 118q0-44 42-44t42 44v20q-4 44-42 46-38-2-42-46z" fill="${L.skin}"/>${hair}
      <g class="eyes"><ellipse cx="${x - 17}" cy="132" rx="4.4" ry="5.6" fill="#28222c"/><ellipse cx="${x + 17}" cy="132" rx="4.4" ry="5.6" fill="#28222c"/></g>
      <path class="bl" d="" stroke="${L.hair}" stroke-width="4" fill="none" stroke-linecap="round"/><path class="br" d="" stroke="${L.hair}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${L.glasses ? `<g fill="none" stroke="#1d1a24" stroke-width="2.6"><rect x="${x - 31}" y="121" width="26" height="21" rx="7"/><rect x="${x + 5}" y="121" width="26" height="21" rx="7"/><path d="M${x - 5} 130h10"/></g>` : ""}
      <path d="M${x - 3} 142q3 6 7 1" stroke="#0004" stroke-width="2.4" fill="none" stroke-linecap="round"/><path class="mo" d="" fill="#8d3a36" stroke="#6f2b2a" stroke-width="3" stroke-linecap="round"/></g></g></g>`;
  };
  $("#panelSvg").innerHTML = `<defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#242136"/><stop offset="1" stop-color="#36314d"/></linearGradient><radialGradient id="sp"><stop offset="0" stop-color="#ffe3b0" stop-opacity=".34"/><stop offset="1" stop-color="#ffe3b0" stop-opacity="0"/></radialGradient><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5636"/><stop offset="1" stop-color="#5d3723"/></linearGradient></defs>
    <rect x="-800" width="2400" height="330" fill="url(#wall)"/>${Array.from({ length: 49 }, (_, i) => `<path d="M${i * 50 - 800} 0v262" stroke="#0000001f" stroke-width="16"/>`).join("")}<rect x="-800" y="250" width="2400" height="20" fill="#0003"/>
    ${Object.keys(PANEL).map(seat).join("")}<path d="M-800 262h2400v68H-800z" fill="url(#tb)"/><path d="M-800 262h2400v5H-800z" fill="#b97a50"/>
    ${Object.keys(PANEL).map((id) => { const x = PANEL[id].look.x; return `<g id="n_${id}"><rect x="${x - 72}" y="276" width="144" height="36" rx="6" fill="#f7f2e8"/><text x="${x}" y="292" text-anchor="middle" font-size="13" font-weight="700" fill="#2a2733" class="nm"></text><rect x="${x - 58}" y="299" width="116" height="6" rx="3" fill="#ddd3c0"/><rect class="tr" x="${x - 58}" y="299" width="58" height="6" rx="3" fill="#2f8f6b"/></g>`; }).join("")}`;
  names();
}
function names() { for (const id in PANEL) { const p = PANEL[id][st.lang]; const e = $(`#n_${id} .nm`); e.textContent = `${p.name} · ${p.role}`; e.setAttribute("font-size", e.textContent.length > 17 ? 11.5 : 13); } }
const shown = { exec: 50, investor: 50, coach: 50 };
function animate() {
  const now = performance.now() / 1000;
  for (const id in PANEL) {
    const x = PANEL[id].look.x, on = st.who.includes(id), g = $("#p_" + id), talk = talker === id && now < talkEnd, k = id.length * 1.7;
    shown[id] += (trust[id] - shown[id]) * 0.06;
    const m = (shown[id] - 50) / 50, act = talker === id;
    g.style.display = $("#n_" + id).style.display = on ? "" : "none"; if (!on) continue;
    g.querySelector(".spot").style.opacity = act ? 1 : run.on && !talker ? 0.35 : 0.12;
    g.querySelector(".body").setAttribute("transform", `translate(0 ${(Math.sin(now * 1.5 + k) * 1.6).toFixed(2)})`);
    const nod = !talker && run.on ? Math.max(0, Math.sin(now * 2.2 + k * 3)) * (m > 0.1 ? 4 : 1.2) : talk ? Math.sin(now * 7) * 1.6 : 0;
    g.querySelector(".head").setAttribute("transform", `translate(0 ${nod.toFixed(2)}) rotate(${(act ? 0 : talker ? Math.sign(PANEL[talker].look.x - x) * 3 : Math.sin(now * 0.6 + k)).toFixed(2)} ${x} 180)`);
    const blink = (now * 0.9 + k) % 3.7 < 0.13 ? 0.12 : 1; g.querySelector(".eyes").setAttribute("transform", `translate(0 ${132 * (1 - blink)}) scale(1 ${blink})`);
    const b = m < 0 ? -m * 7 : -m * 2, by = 116 - Math.max(0, m) * 4;
    g.querySelector(".bl").setAttribute("d", `M${x - 27} ${by - b * 0.3}L${x - 9} ${by + b}`); g.querySelector(".br").setAttribute("d", `M${x + 27} ${by - b * 0.3}L${x + 9} ${by + b}`);
    const open = talk ? 3 + Math.abs(Math.sin(now * 11)) * 9 : 0, c = 160 + m * 9;
    g.querySelector(".mo").setAttribute("d", talk ? `M${x - 11} 157Q${x} ${157 - 2} ${x + 11} 157Q${x} ${157 + open * 1.7} ${x - 11} 157Z` : `M${x - 12} ${160 - m * 3}Q${x} ${c} ${x + 12} ${160 - m * 3}Q${x} ${c} ${x - 12} ${160 - m * 3}Z`);
    const tr = $(`#n_${id} .tr`); tr.setAttribute("width", (1.16 * shown[id]).toFixed(1)); tr.setAttribute("fill", shown[id] < 40 ? "#e4572e" : shown[id] < 60 ? "#d99a2b" : "#2f8f6b");
  }
  tick(); requestAnimationFrame(animate);
}
function bubble(who, txt) {
  const b = $("#bubble"); if (!who) { b.hidden = true; talker = null; window.speechSynthesis?.cancel(); return; }
  const p = PANEL[who][st.lang]; $("#bubWho").textContent = `${p.name} · ${p.role}`; $("#bubTxt").textContent = txt; b.hidden = false;
  const W = $("#stage").clientWidth, R = $("#panelSvg").getBoundingClientRect(), S0 = $("#stage").getBoundingClientRect();
  const vis = Math.min(R.width, R.height * 800 / 330), x = R.left - S0.left + (R.width - vis) / 2 + PANEL[who].look.x / 800 * vis, half = b.offsetWidth / 2, c = clamp(x, half + 8, W - half - 8);
  b.style.left = c + "px"; b.style.setProperty("--tail", clamp(50 + (x - c) / (half * 2) * 100, 6, 94) + "%");
  talker = who; talkEnd = performance.now() / 1000 + clamp(txt.length * 0.075, 1.5, 7); beep(330, 0.18, 0.06); speak(txt, who);
}

/* ---------- 원고 ---------- */
let undoTxt = null;
const script = () => $("#scriptIn").value, sents = () => CR.split(script());
const demoScript = () => DEMO && script() === SAMPLE[st.lang];
function refresh() {
  const a = sents().map((x) => x.s), u = a.reduce((n, s) => n + CR.units(s, st.lang), 0), sec = u / TARGET().v * 60, lim = +$("#limSel").value;
  const k = a.reduce((n, s, i) => n + (CR.issues(s, i, a, st.lang).length ? 1 : 0), 0);
  $("#scriptMeta").textContent = t("chars", { n: a.length, c: u, k });
  $("#estTxt").textContent = !a.length ? "" : t("est", { t: dur(sec), l: lim }) + (sec > lim * 60 ? " · " + t("over", { t: dur(sec - lim * 60) }) : "");
  if (!DEMO) LS.set("script", script());
  sentList(a);
}
let openI = -1;
function sentList(a = sents().map((x) => x.s)) {
  $("#sentList").innerHTML = a.map((s, i) => {
    const is = CR.issues(s, i, a, st.lang); let h = esc(s);
    for (const w of new Set(is.map((x) => x.w).filter(Boolean))) h = h.replace(esc(w), `<mark>${esc(w)}</mark>`);
    return `<li data-i="${i}"><button class="sbtn">${h}</button><div class="tags">${is.length ? is.map((x) => `<span class="tag">${t("is_" + x.type)}</span>`).join("") : `<span class="tag good">${t("clean")}</span>`}</div><div class="vars" hidden></div></li>`;
  }).join("");
}
async function openPolish(i) {
  const li = $(`#sentList li[data-i="${i}"]`); if (!li || run.on) return;
  const box = li.querySelector(".vars"); if (!box.hidden) { box.hidden = true; openI = -1; return; }
  $$("#sentList .vars").forEach((v) => (v.hidden = true)); box.hidden = false; openI = i;
  const all = sents().map((x) => x.s), s = all[i]; let vs = [], src = t("srcRule");
  const rule = () => CR.polish(s, st.lang).map((v) => ({ label: t("v_" + v.k), text: v.text, why: "" }));
  if (DEMO && s === CR.split(SAMPLE[st.lang])[i]?.s && DEMO_()[ "polish"][i]) { vs = DEMO_().polish[i].map(([label, text, why]) => ({ label, text, why })); src = t("srcDemo"); }
  else if (useAI()) { box.innerHTML = `<span class="muted">${t("polishing")}</span>`; try { vs = (await ask.polish(s, all)).variants.slice(0, 3); src = "Gemini · " + st.model; } catch (e) { toast(t("fallback") + e.message); vs = rule(); } }
  else vs = rule();
  if (openI !== i || !box.isConnected) return;
  box.innerHTML = vs.length ? vs.map((v, k) => `<div class="var"><small><b>${esc(v.label)}</b>${v.why ? " · " + esc(v.why) : ""}</small><p>${diff(s, v.text)}</p><button class="primary" data-ap="${k}">${t("apply")}</button></div>`).join("") + `<small class="src" style="color:#766f7c">${esc(src)}</small>` : `<span class="muted">${t("noVar")}</span>`;
  box.querySelectorAll("[data-ap]").forEach((b) => (b.onclick = () => applyLine(i, s, vs[b.dataset.ap].text)));
}
const DEMO_ = () => window.DEMO[st.lang];
const diff = (a, b) => { const A0 = new Set(a.split(/\s+/)); return b.split(/\s+/).map((w) => A0.has(w) ? esc(w) : `<ins>${esc(w)}</ins>`).join(" "); };
function applyLine(i, old, txt) {
  const x = sents()[i]; if (!x || x.s !== old) return;
  undoTxt = script(); $("#scriptIn").value = undoTxt.slice(0, x.at) + txt + undoTxt.slice(x.at + old.length); $("#undoBtn").hidden = false; openI = -1; refresh(); beep(660); toast(t("applied"));
}

/* ---------- 리허설 ---------- */
const run = { on: false, sents: [] };
const views = ["idleView", "readView", "ansView", "verView"], view = (v) => views.forEach((x) => ($("#" + x).hidden = x !== v));
const tab = (k) => { $$("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === k)); $$(".pane").forEach((p) => (p.hidden = p.dataset.pane !== k)); };
async function start() {
  const a = sents().map((x) => x.s); if (a.length < 2) return toast(t("noScript")); if (!st.who.length) return toast(t("noPanel"));
  const lvl = +$("#presSel").value, isDemo = demoScript();
  let plan = CR.plan(a, st.lang, st.who, lvl), src = "rule";
  if (isDemo) { plan = DEMO_().plan.filter((p) => st.who.includes(p.who)).slice(0, [0, 2, 3, 3][lvl]).map((p) => ({ ...p, src: "demo" })); src = "demo"; }
  else if (useAI()) {
    $("#startBtn").disabled = true; $("#startBtn").textContent = t("planning");
    try {
      const r = await ask.plan(a, [0, 2, 3, 5][lvl]), seen = new Set();
      const p = r.objections.filter((o) => a[o.sentence] && st.who.includes(o.who) && !seen.has(o.sentence) && seen.add(o.sentence)).map((o) => ({ i: o.sentence, who: o.who, q: o.objection, hint: o.hint, src: "ai" })).sort((x, y) => x.i - y.i);
      if (p.length) { plan = p; src = "ai"; }
    } catch (e) { toast(t("fallback") + e.message); }
    $("#startBtn").disabled = false; $("#startBtn").textContent = t("start");
  }
  for (const k in trust) trust[k] = 50;
  Object.assign(run, { on: true, sents: a, plan, src, i: -1, log: [], times: [], talk: 0, heard: "", fill: 0, cur: null, mode: "read", demo: isDemo });
  $("#scriptIn").readOnly = true; $("#logList").innerHTML = `<p class="empty">${t("logEmpty")}</p>`; tab("log"); bubble(null);
  if ($("#micChk").checked) await micStart();
  nextLine(); beep(520);
}
function nextLine() {
  run.i++; if (run.i >= run.sents.length) return finish();
  run.t0 = performance.now(); run.mode = "read"; run.heard = ""; run.cover = 0; view("readView");
  $("#prevS").textContent = run.sents[run.i - 1] || ""; $("#nextS").textContent = run.sents[run.i + 1] || "";
  $("#nowS").innerHTML = run.sents[run.i].split(/\s+/).map((w) => `<span>${esc(w)}</span>`).join(" ");
  $("#hSent").textContent = `${run.i + 1}/${run.sents.length}`;
}
function lineDone() {
  if (!run.on || run.mode !== "read") return;
  const sec = Math.max(0.3, (performance.now() - run.t0) / 1000), u = CR.units(run.sents[run.i], st.lang);
  run.times.push({ i: run.i, sec, pace: Math.round(u / sec * 60) }); run.talk += sec;
  for (const w of st.who) trust[w] = clamp(trust[w] + (CR.issues(run.sents[run.i], run.i, run.sents, st.lang).length ? -2 : 2), 5, 98);
  const it = run.plan.find((p) => p.i === run.i && !p.done);
  if (it) { it.done = true; challenge(it); } else nextLine();
}
function challenge(it) {
  run.mode = "answer"; run.cur = it; trust[it.who] = clamp(trust[it.who] - 14, 5, 98); view("ansView"); bubble(it.who, it.q);
  $("#chalS").textContent = run.sents[it.i]; $("#ansIn").value = ""; $("#ansIn").placeholder = t("ansPh"); $("#hintTxt").hidden = true; $("#hintBtn").hidden = !it.hint; $("#exBtn").hidden = !it.strong; $("#ansIn").focus({ preventScroll: true });
}
async function answer() {
  const it = run.cur, a = $("#ansIn").value.trim(); if (run.mode !== "answer") return; if (a.length < 2) return toast(t("ansEmpty"));
  run.mode = "judge"; $("#ansBtn").disabled = true; $("#ansBtn").textContent = t("judging");
  const L = CR.judge(a, st.lang); let r = { score: L.score, verdict: t(L.score >= 70 ? "v_good" : L.score >= 45 ? "v_mid" : "v_low"), better: "", src: "srcRule", ok: L.ok };
  if (it.src === "demo" && a === it.strong) r = { ...r, score: it.score, verdict: it.text, src: "srcDemo" };
  else if (useAI()) try { const g = await ask.judge(it, run.sents[it.i], a); r = { ...r, score: clamp(Math.round(g.score), 0, 100), verdict: g.verdict, better: g.better, src: "srcAI", ok: null }; } catch (e) { toast(t("fallback") + e.message); }
  $("#ansBtn").disabled = false; $("#ansBtn").textContent = t("answer"); if (!run.on || run.cur !== it) return;
  run.log.push({ ...it, a, ...r }); trust[it.who] = clamp(trust[it.who] + (r.score - 40) * 0.75, 5, 98); logView();
  run.mode = "verdict"; view("verView"); bubble(it.who, r.verdict); beep(r.score >= 70 ? 784 : r.score >= 45 ? 523 : 262, 0.25);
  $("#verN").textContent = r.score; $("#verTxt").textContent = r.better ? `${t("better")}: ${r.better}` : it.src === "demo" && r.src === "srcRule" ? `${t("better")}: ${it.strong}` : `“${a}”`; $("#verSrc").textContent = t(r.src);
  $("#verList").innerHTML = r.ok ? Object.entries(r.ok).map(([k, v]) => `<li>${v ? "✓" : "–"} ${t("c_" + k)}</li>`).join("") : "";
  // 낮은 점수면 한 번만 다시 묻는다
  run.again = r.score < 45 && !it.retry ? { ...it, retry: true, strong: "", q: t("follow"), src: useAI() ? "ai" : "rule" } : null; $("#contBtn").focus({ preventScroll: true });
}
function skip() { if (run.mode !== "answer") return; const it = run.cur; run.log.push({ ...it, a: "", score: 0, skipped: true, src: "srcRule" }); trust[it.who] = clamp(trust[it.who] - 10, 5, 98); logView(); bubble(null); nextLine(); }
function cont() { if (run.mode !== "verdict") return; const g = run.again; run.again = null; bubble(null); g ? challenge(g) : nextLine(); }
function logView() {
  $("#logList").innerHTML = run.log?.length ? run.log.map((l) => `<div class="qa"><b>${esc(PANEL[l.who][st.lang].name)} · ${esc(PANEL[l.who][st.lang].role)}</b><p>${esc(l.q)}</p><p class="a">${l.skipped ? t("skipped") : esc(l.a)}</p>${l.skipped ? "" : `<p class="f"><b>${l.score}</b> · ${esc(l.verdict)} <span>(${t(l.src)})</span></p>`}</div>`).join("") : `<p class="empty">${t("logEmpty")}</p>`;
  $("#logList").parentElement.scrollTop = 1e6;
}
function stop() { run.on = false; micStop(); bubble(null); view("idleView"); $("#scriptIn").readOnly = false; for (const k in trust) trust[k] = 50; }
function tick() {
  if (!run.on || run.i < 0 || !run.sents[run.i]) return; // 마이크 권한을 기다리는 동안에는 아직 문장이 없다
  const e = run.mode === "read" ? (performance.now() - run.t0) / 1000 : 0, tot = run.talk + e; $("#hTime").textContent = mmss(tot);
  const done = run.times.reduce((n, x) => n + CR.units(run.sents[x.i], st.lang), 0); $("#hPace").textContent = done ? `${Math.round(done / run.talk * 60)} ${t("unit")}` : "–";
  if (run.mode !== "read") return;
  const u = CR.units(run.sents[run.i], st.lang), fr = mic.sr ? run.cover : e * TARGET().v / 60 / u, sp = $$("#nowS span"); let acc = 0;
  sp.forEach((x) => { const w = CR.units(x.textContent, st.lang) / u; x.className = acc + w <= fr + 0.001 ? "said" : acc <= fr ? "cur" : ""; acc += w; });
  if (!mic.sr && $("#autoChk").checked && fr >= 1 + 24 / u * 0.12) lineDone();
}

/* ---------- 마이크(선택) ---------- */
const mic = { sr: null, stream: null };
async function micStart() {
  try {
    mic.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); ac ??= new AudioContext(); const an = ac.createAnalyser(); an.fftSize = 512; mic.node = ac.createMediaStreamSource(mic.stream); mic.node.connect(an); const buf = new Float32Array(512);
    $("#micState").hidden = false; const lv = () => { if (!mic.stream) return; an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; $("#micLvl").style.setProperty("--v", clamp(Math.sqrt(s / 512) * 420, 0, 100) + "%"); requestAnimationFrame(lv); }; lv();
  } catch { toast(t("micNo")); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { $("#micTxt").textContent = t("micLvl"); return; }
  const r = new SR(); r.lang = st.lang === "ko" ? "ko-KR" : "en-US"; r.continuous = r.interimResults = true; mic.base = 0;
  r.onresult = (e) => {
    if (run.mode === "answer") { let s = ""; for (let k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) s += e.results[k][0].transcript; if (s) $("#ansIn").value = ($("#ansIn").value + " " + s).trim(); mic.base = e.results.length; return; }
    let s = ""; for (let k = mic.base; k < e.results.length; k++) s += e.results[k][0].transcript + " "; run.heard = s; $("#micTxt").textContent = s.slice(-40);
    for (let k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) run.fill += (e.results[k][0].transcript.match(CR.RX[st.lang].fillers) || []).length;
    run.cover = coverage(run.sents[run.i] || "", s); if (run.mode === "read" && run.cover >= 0.82) { mic.base = e.results.length; lineDone(); }
  };
  r.onerror = (e) => { if (["not-allowed", "service-not-allowed", "network", "audio-capture"].includes(e.error)) { mic.sr = null; $("#micTxt").textContent = t("micLvl"); } }; r.onend = () => { if (run.on && mic.sr) { mic.base = 0; try { r.start(); } catch {} } };
  try { r.start(); mic.sr = r; $("#micTxt").textContent = t("micOn"); } catch { $("#micTxt").textContent = t("micLvl"); }
}
function micStop() { const r = mic.sr; mic.sr = null; r?.stop(); mic.stream?.getTracks().forEach((x) => x.stop()); mic.stream = null; $("#micState").hidden = true; }
// 원고 글자를 인식된 말 안에서 순서대로 얼마나 찾았는지(0~1)
function coverage(s, h) { const n = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), a = n(s), b = n(h); let j = 0; for (const c of b) { const k = a.slice(j, j + 4).indexOf(c); if (k >= 0) j += k + 1; } return a ? j / a.length : 0; }

/* ---------- 리포트 ---------- */
async function finish() {
  run.on = false; micStop(); bubble(null); view("idleView"); $("#scriptIn").readOnly = false;
  const a = run.sents, T = TARGET(), lim = +$("#limSel").value, is = a.flatMap((s, i) => CR.issues(s, i, a, st.lang).map((x) => ({ ...x, i })));
  const near = run.times.map((x) => x.pace >= T.lo && x.pace <= T.hi ? 100 : clamp(100 - Math.abs(x.pace - (x.pace < T.lo ? T.lo : T.hi)) / T.v * 160, 0, 100));
  const sc = { pace: Math.round(near.reduce((p, x) => p + x, 0) / near.length), clear: Math.round(clamp(100 - is.reduce((n, x) => n + x.weight, 0) / a.length * 26, 10, 100)), answer: run.log.length ? Math.round(run.log.reduce((n, l) => n + l.score, 0) / run.log.length) : null, close: is.some((x) => x.type === "noask") ? 30 : run.talk > lim * 60 ? 65 : 95 };
  const vals = Object.values(sc).filter((v) => v !== null), total = Math.round(vals.reduce((x, y) => x + y, 0) / vals.length), avg = a.reduce((n, s) => n + CR.units(s, st.lang), 0) / run.talk * 60;
  const good = [], fix = [], sk = run.log.filter((l) => l.skipped).length;
  if (sc.pace >= 75) good.push(t("g_pace")); if (sc.answer >= 70) good.push(t("g_answer")); if (sc.close >= 90) good.push(t("g_ask")); if (/\d/.test(a.join(""))) good.push(t("g_num")); if (!good.length) good.push(t("g_done"));
  if (avg > T.hi) fix.push(t("f_fast")); if (avg < T.lo) fix.push(t("f_slow")); if (run.talk > lim * 60) fix.push(t("f_over")); if (sk) fix.push(t("f_skip", { n: sk })); if (sc.close < 50) fix.push(t("f_ask"));
  is.filter((x) => x.w).sort((x, y) => y.weight - x.weight).slice(0, 3).forEach((x) => fix.push(t("f_is", { w: x.w, k: t("is_" + x.type), i: x.i + 1 })));
  let r = { head: t(total >= 80 ? "h_top" : total >= 58 ? "h_mid" : "h_low"), good: good.slice(0, 3), fix: fix.slice(0, 4), next: (CR.plan(a, st.lang, st.who, 3).find((p) => !run.log.some((l) => l.i === p.i)) || {}).q || "", src: "srcRule" };
  if (run.demo && run.log.length && run.log.every((l) => l.src === "srcDemo")) r = { ...DEMO_().report, src: "srcDemo" };
  const hist = JSON.parse(LS.get("hist", "[]")), prev = DEMO ? null : hist.at(-1);
  if (!DEMO) LS.set("hist", JSON.stringify([...hist, { d: Date.now(), total }].slice(-10)));
  Object.assign(run, { rep: { r, sc, total, prev: prev?.total, avg, lim } }); report(); tab("report"); beep(880, 0.4);
  if (useAI()) try { const g = await ask.report({ sentences: a, pace: run.times.map((x) => x.pace), target: T, qa: run.log.map((l) => ({ q: l.q, a: l.a, score: l.score })), seconds: Math.round(run.talk), limitMin: lim }); run.rep.r = { ...g, src: "srcAI" }; report(); } catch (e) { toast(t("fallback") + e.message); }
}
function report() {
  if (!run.rep) { $("#report").innerHTML = `<p class="empty">${t("repEmpty")}</p>`; return; }
  const { r, sc, total, prev, lim } = run.rep, T = TARGET(), n = run.times.length, W = 370, H = 120, mx = Math.max(T.hi * 1.25, ...run.times.map((x) => x.pace)), y = (v) => H - v / mx * H, bw = Math.min(26, (W - 34) / n - 5), li = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const chart = `<svg viewBox="0 0 ${W} ${H + 18}" width="100%" role="img"><rect x="30" y="${y(T.hi)}" width="${W - 30}" height="${y(T.lo) - y(T.hi)}" fill="#cfe4d9"/><text x="26" y="${y(T.hi) + 4}" text-anchor="end">${T.hi}</text><text x="26" y="${y(T.lo) + 4}" text-anchor="end">${T.lo}</text>${run.times.map((x, k) => { const cx = 34 + (k + 0.5) * (W - 34) / n, ok = x.pace >= T.lo && x.pace <= T.hi; return `<rect x="${cx - bw / 2}" y="${y(x.pace)}" width="${bw}" height="${H - y(x.pace)}" rx="3" fill="${ok ? "#4d6fb3" : "#e4572e"}"><title>${x.i + 1}: ${x.pace} ${t("unit")}</title></rect><text x="${cx}" y="${H + 14}" text-anchor="middle">${x.i + 1}</text>`; }).join("")}</svg>`;
  $("#report").innerHTML = `<div class="rep"><div class="big"><b>${total}</b><p>${esc(r.head)}</p></div><p class="muted">${t("r_total", { t: dur(run.talk), l: lim, q: run.log.length })}${prev != null ? " · " + t("r_prev", { d: (total - prev >= 0 ? "+" : "") + (total - prev) }) : ""}${run.fill ? " · " + t("micFill", { n: run.fill }) : ""}</p>
    ${Object.entries(sc).filter(([, v]) => v !== null).map(([k, v]) => `<div class="bar"><span>${t("r_" + k)}</span><i style="--v:${v}%"></i><em>${v}</em></div>`).join("")}
    <h3>${t("r_chart")} <small class="muted">${t("unit")} · ${t("r_band")} ${T.lo}–${T.hi}</small></h3>${chart}<h3>${t("r_good")}</h3>${li(r.good)}<h3>${t("r_fix")}</h3>${li(r.fix)}${r.next ? `<h3>${t("r_next")}</h3><p style="margin:0">${esc(r.next)}</p>` : ""}
    <p class="muted">${t(r.src)} · ${t("r_note")}</p><button id="saveRep" class="ghost dk">${t("r_save")}</button></div>`;
  $("#saveRep").onclick = () => { const u = URL.createObjectURL(new Blob([md()], { type: "text/markdown" })), l = document.createElement("a"); l.href = u; l.download = "cold-read-report.md"; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
}
function md() {
  const { r, sc, total, lim } = run.rep;
  return `# ${t("appName")} — ${t("tReport")}\n\n**${total}/100** ${r.head}\n\n${t("r_total", { t: dur(run.talk), l: lim, q: run.log.length })}\n\n${Object.entries(sc).filter(([, v]) => v !== null).map(([k, v]) => `- ${t("r_" + k)}: ${v}`).join("\n")}\n\n## ${t("r_good")}\n${r.good.map((x) => "- " + x).join("\n")}\n\n## ${t("r_fix")}\n${r.fix.map((x) => "- " + x).join("\n")}\n\n## ${t("tLog")}\n${run.log.map((l) => `- **${PANEL[l.who][st.lang].role}**: ${l.q}\n  - ${l.skipped ? t("skipped") : `${l.a} (${l.score})`}`).join("\n")}\n\n## ${t("tScript")}\n${run.sents.join("\n")}\n\n_${t(r.src)} · ${t("r_note")}_\n`;
}

/* ---------- 화면 ---------- */
function seats() { $("#seats").innerHTML = Object.keys(PANEL).map((id) => { const p = PANEL[id][st.lang]; return `<button class="seat" data-w="${id}" aria-pressed="${st.who.includes(id)}"><b>${esc(p.role)} · ${esc(p.name)}</b><small>${esc(p.desc)}</small></button>`; }).join(""); }
function i18n() {
  document.documentElement.lang = st.lang; $$("[data-i18n]").forEach((e) => (e.textContent = t(e.dataset.i18n))); $("#langBtn").textContent = st.lang === "ko" ? "EN" : "한국어"; $("#soundBtn").textContent = t(st.sound ? "soundOn" : "soundOff"); $("#soundBtn").setAttribute("aria-pressed", st.sound);
  $("#scriptIn").placeholder = t("scriptPh"); $("#scriptIn").setAttribute("aria-label", t("tScript")); $("#ansIn").setAttribute("aria-label", t("answer")); const b = $("#modeBadge"); b.textContent = t(DEMO ? "badgeDemo" : st.key ? "badgeAI" : "badgeRule"); b.classList.toggle("demo", DEMO); seats(); names(); refresh(); logView(); report();
}
$("#langBtn").onclick = () => { const was = Object.values(SAMPLE).includes(script()); if (run.on) stop(); run.rep = null; run.log = []; st.lang = st.lang === "ko" ? "en" : "ko"; LS.set("lang", st.lang); if (was) $("#scriptIn").value = SAMPLE[st.lang]; i18n(); };
$("#soundBtn").onclick = () => { st.sound = !st.sound; LS.set("sound", st.sound ? "on" : "off"); if (!st.sound) window.speechSynthesis?.cancel(); i18n(); };
$("#seats").onclick = (e) => { const b = e.target.closest("[data-w]"); if (!b) return; const w = b.dataset.w; st.who = st.who.includes(w) ? st.who.filter((x) => x !== w) : [...st.who, w]; seats(); };
$("#tabs").onclick = (e) => e.target.dataset.tab && tab(e.target.dataset.tab);
$("#sentList").onclick = (e) => { const b = e.target.closest(".sbtn"); if (b) openPolish(+b.closest("li").dataset.i); };
$("#undoBtn").onclick = () => { if (undoTxt == null) return; $("#scriptIn").value = undoTxt; undoTxt = null; $("#undoBtn").hidden = true; refresh(); };
$("#scriptIn").oninput = refresh; $("#limSel").onchange = refresh;
$("#sampleBtn").onclick = () => { if (run.on) return; $("#scriptIn").value = SAMPLE[st.lang]; refresh(); };
$("#clearBtn").onclick = () => { if (run.on) return; undoTxt = script(); $("#undoBtn").hidden = false; $("#scriptIn").value = ""; refresh(); };
$("#fileIn").onchange = async (e) => { const f = e.target.files[0]; if (f && !run.on) { $("#scriptIn").value = (await f.text()).slice(0, 20000); refresh(); } e.target.value = ""; };
$("#startBtn").onclick = start; $("#stopBtn").onclick = stop; $("#nextBtn").onclick = lineDone; $("#skipBtn").onclick = skip; $("#contBtn").onclick = cont;
$("#hintBtn").onclick = () => { $("#hintTxt").textContent = run.cur.hint; $("#hintTxt").hidden = false; };
$("#exBtn").onclick = () => { $("#ansIn").value = run.cur.strong || ""; };
$("#ansView").onsubmit = (e) => { e.preventDefault(); answer(); };
$("#ansIn").onkeydown = (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); answer(); } };
addEventListener("keydown", (e) => { if (!run.on || run.mode !== "read" || /TEXTAREA|INPUT|SELECT|BUTTON/.test(document.activeElement.tagName) && document.activeElement.id !== "startBtn" && document.activeElement.id !== "nextBtn" && document.activeElement !== document.body) return; if ((e.code === "Space" || e.code === "ArrowRight") && !e.repeat) { e.preventDefault(); lineDone(); } });
addEventListener("resize", () => { if (talker) bubbleFix(); }); function bubbleFix() { const s = st.sound; st.sound = false; bubble(talker, $("#bubTxt").textContent); st.sound = s; }
$("#keyBtn").onclick = () => { $("#keyIn").value = st.key; const known = [...$("#modelSel").options].some((o) => o.value === st.model); $("#modelSel").value = known ? st.model : "custom"; $("#modelCustom").hidden = known; $("#modelCustom").value = known ? "" : st.model; $("#keyDlg").showModal(); };
$("#modelSel").onchange = () => ($("#modelCustom").hidden = $("#modelSel").value !== "custom");
$("#keySave").onclick = () => { st.key = $("#keyIn").value.trim(); st.model = $("#modelSel").value === "custom" ? $("#modelCustom").value.trim() || "gemini-4-neon" : $("#modelSel").value; LS.set("key", st.key); LS.set("model", st.model); i18n(); toast(t("saved")); };

drawPanel(); $("#scriptIn").value = DEMO ? SAMPLE[st.lang] : LS.get("script", "") || SAMPLE[st.lang]; i18n(); view("idleView"); requestAnimationFrame(animate);
window.__cr = { st, run, trust, lineDone, start, CR };
})();
