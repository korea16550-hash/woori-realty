/* 매물 관리: 저장하면 손님이 보는 홈페이지(listings.json, img/items/)에 바로 올린다. 열쇠는 이 컴퓨터에만 저장한다. */
(() => {
"use strict";
const REPO = "korea16550-hash/woori-realty", BRANCH = "main", KEY = "woori_publish_key_v1", OLD = "woori_items_v1";
const REGIONS = ["동성로, 반월당, 교동", "대구전지역", "서울,경기", "부산 및 전국"];
const TYPES = ["카페·디저트", "음식점·주점", "뷰티·패션·판매업", "병원·학원", "업종무관", "빌딩·토지"];
const REGION_MAP = { "동성로·공평동": REGIONS[0], "반월당·교동": REGIONS[0], "대구 전역": REGIONS[1], "서울·수도권": REGIONS[2], "부산·전국": REGIONS[3] };
const TYPE_MAP = { "뷰티·패션": TYPES[2], "병의원·학원": TYPES[3] };
const FIELDS = ["id", "title", "region", "type", "deal", "addr", "deposit", "rent", "premium", "unit", "size", "areaUnit", "areaKind", "areaApprox", "areaNote", "landSize", "floor", "total", "maint", "parking", "use", "moveIn", "direction", "approved", "toilets", "detail", "isNew", "status", "imgs"];
const KINDS = ["전용면적", "해당 층 면적", "연면적", "대지면적"];
const MAX = 20;
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const digits = s => Number(String(s ?? "").replace(/[^\d]/g, "")) || 0;
const won = v => { v = Math.round(Number(v) || 0); if (v <= 0) return "0원"; const e = Math.floor(v / 1e8), m = Math.floor(v % 1e8 / 1e4), r = v % 1e4; return [e && e.toLocaleString("ko-KR") + "억", m && m.toLocaleString("ko-KR") + "만", r && r.toLocaleString("ko-KR")].filter(Boolean).join(" ") + "원"; };
const price = x => x.deal === "매매" ? `매매 ${won(x.deposit)}` : `보증 ${won(x.deposit)} / 월 ${won(x.rent)}${x.premium ? ` / 권리 ${won(x.premium)}` : " / 무권리"}`;
/* 비어 있어서 손님 화면에 안 나오는 칸. 방향은 비어 있어도 되고, 토지(대지면적)는 소재지와 면적만 따진다 */
const CELLS = [["addr", "소재지"], ["size", "면적(㎡)"], ["use", "건축물 용도"], ["moveIn", "입주가능일"], ["approved", "사용승인일"], ["toilets", "화장실 수"], ["floor", "해당 층"], ["total", "총 층수"], ["maint", "관리비"], ["parking", "주차"]];
const NOT_LAND = ["floor", "total", "moveIn", "direction", "approved", "toilets"], LAND_OK = [...NOT_LAND, "use", "maint", "parking"];
const isEmpty = (x, k) => k === "size" ? !(x.areaUnit === "m2" && Number(x.size) > 0) : k === "maint" && String(x[k] ?? "").trim() === "0" ? true : !String(x[k] ?? "").trim();
const missing = x => CELLS.filter(([k]) => !(x.areaKind === "대지면적" && LAND_OK.includes(k)) && isEmpty(x, k)).map(c => c[1]);
/* 방금 올린 사진은 홈페이지에 퍼지기 전이라 저장소에서 바로 보여 준다 */
const src = s => s.startsWith("data:") ? s : `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${s}`;
const busy = t => { $("#busy").hidden = !t; $("#busy").textContent = t || ""; };
const say = t => { $("#msg").textContent = t; $("#msg").hidden = false; clearTimeout(say.h); say.h = setTimeout(() => $("#msg").hidden = true, 6000); };
const getKey = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };

let items = [], online = false, edit = null, draft = [], saving = false, saved = false, changed = false, dirty = () => false;

/* 맨 위에 늘 붙어 있는 단추. 홈페이지 위에 뜬 창에서는 ×가 나가기라서 나가기 단추를 감춘다. 고치던 것이 있을 때만 한 번 묻는다 */
const IN = window.top !== window.self; if (IN) document.documentElement.classList.add("in");
const bar = document.createElement("nav"); bar.id = "bar";
bar.innerHTML = `<button type="button" id="exit"${IN ? " hidden" : ""}>← 홈페이지로 나가기</button><button type="button" id="tolist" hidden>매물 목록</button><button type="button" id="tonew" hidden>+ 새 매물 등록</button>`;
document.body.prepend(bar);
const tabs = on => { $("#tolist").hidden = $("#tonew").hidden = !on; $("#tolist").classList.toggle("p", on === "list"); $("#tonew").classList.toggle("p", on === "new"); };
const leave = () => !saving && (!dirty() || confirm("저장하지 않은 내용이 있습니다. 나갈까요?"));
window.canLeave = leave;
window.savedItems = () => changed ? items.map(x => ({ ...x, imgs: x.imgs.map(src) })) : null;
$("#exit").onclick = () => { if (leave()) location.href = "./"; };
$("#tolist").onclick = () => { if (leave()) { listView(); scrollTo(0, 0); } };
$("#tonew").onclick = () => { if (!leave()) return; if (!online && items.length) return say("먼저 지금 있는 매물을 손님 화면에 올려 주세요."); formView(null); };

async function gh(path, opt = {}, key = getKey()) {
  let r;
  try { r = await fetch(`https://api.github.com/repos/${REPO}${path}`, { ...opt, cache: "no-store", headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${key}`, ...(opt.headers || {}) } }); }
  catch { throw new Error("인터넷 연결을 확인해 주세요."); }
  if (r.ok) return r;
  const e = new Error(r.status === 401 ? "이 컴퓨터의 등록 기한이 지났습니다. 새로고침한 뒤 다시 등록해 주세요." : r.status === 403 || r.status === 404 ? "이 컴퓨터로는 홈페이지에 올릴 수 없습니다." : r.status === 409 || r.status === 422 ? "다른 곳에서 먼저 바뀌었습니다. 새로고침한 뒤 다시 해 주세요." : `올리지 못했습니다. (${r.status})`);
  e.status = r.status; throw e;
}
const post = (p, b, method = "POST") => gh(p, { method, body: JSON.stringify(b) }).then(r => r.json());

function clean(x) {
  const y = {}; FIELDS.forEach(k => { if (x[k] !== undefined) y[k] = x[k]; });
  y.region = REGION_MAP[y.region] || y.region; y.type = TYPE_MAP[y.type] || y.type;
  if (x.unit !== "won") { ["deposit", "rent", "premium"].forEach(k => y[k] = (Number(x[k]) || 0) * 10000); y.unit = "won"; }
  if (!Array.isArray(y.imgs)) y.imgs = x.img ? [x.img] : [];
  if (y.detail === undefined) y.detail = x.say || "";
  y.status = y.status || "ok"; return y;
}
const local = () => { try { return (JSON.parse(localStorage.getItem(OLD)) || []).filter(x => !x.sample).map(clean); } catch { return []; } };
async function readOnline() {
  try { const r = await gh(`/contents/listings.json?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } }); const a = await r.json(); return Array.isArray(a) ? a.map(clean) : []; }
  catch (e) { if (e.status === 404) return null; throw e; }
}
/* 손님에게 보이면 안 되는 글자가 있는지 살핀다. 지우지는 않고 알려만 준다 */
function warn(x) {
  const t = [x.title, x.addr, x.detail, x.maint, x.parking, x.areaNote, x.use, x.moveIn, x.direction, x.approved, x.toilets].join(" \n "), w = [];
  if (/01[016789][\s.-]?\d{3,4}[\s.-]?\d{4}/.test(t)) w.push("휴대폰 번호");
  if (/[가-힣]\s?\d{1,4}(-\d{1,4})?\s?번지|[동가리로길]\s?\d{1,4}-\d{1,4}(?!\d)|\d{2,4}\s?호(?![가-힣선텔])/.test(t)) w.push("번지나 호수");
  if (/(건물주|임대인|임차인|소유주|사장님?|점주)\s*[:：]?\s*[가-힣]{2,4}\s?(씨|님|연락)/.test(t)) w.push("사람 이름");
  if (/[\d몇십백천]\s*평(?!균|일)|평수|평형|평당|\(평\)/.test(t)) w.push("'평' (면적은 ㎡로 적습니다)");
  return w;
}

/* 사진과 목록을 한 번에 올린다(한 묶음이라 중간에 끊겨도 홈페이지는 그대로다) */
async function publish(next, note) {
  if (saving) return false; saving = true;
  try {
    busy("준비하는 중입니다…");
    const head = (await gh(`/git/ref/heads/${BRANCH}`).then(r => r.json())).object.sha;
    const base = (await gh(`/git/commits/${head}`).then(r => r.json())).tree.sha;
    const out = next.map(x => ({ ...clean(x), imgs: [...x.imgs] })), tree = [];
    const all = out.reduce((n, x) => n + x.imgs.filter(s => s.startsWith("data:")).length, 0); let n = 0;
    for (const x of out) for (let i = 0; i < x.imgs.length; i++) {
      const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(x.imgs[i]);
      if (!m) { if (x.imgs[i].startsWith("data:")) throw new Error("열 수 없는 사진이 있습니다: " + x.title); continue; }
      busy(`사진 올리는 중입니다… ${++n} / ${all}\n창을 닫지 마세요.`);
      const b = await post("/git/blobs", { content: m[2], encoding: "base64" });
      const path = `img/items/${x.id}-${b.sha.slice(0, 10)}.${m[1] === "jpeg" ? "jpg" : m[1]}`;
      tree.push({ path, mode: "100644", type: "blob", sha: b.sha }); x.imgs[i] = path;
    }
    busy("홈페이지에 올리는 중입니다…");
    tree.push({ path: "listings.json", mode: "100644", type: "blob", content: JSON.stringify(out, null, 1) });
    const t = await post("/git/trees", { base_tree: base, tree });
    const c = await post("/git/commits", { message: note, tree: t.sha, parents: [head] });
    await post(`/git/refs/heads/${BRANCH}`, { sha: c.sha, force: false }, "PATCH");
    items = out; online = true; saved = changed = true; return true;
  } catch (e) { say(e.message); return false; }
  finally { busy(""); saving = false; }
}

/* 이 컴퓨터 비밀번호: 소금을 섞은 값(PBKDF2)만 이 컴퓨터에 저장한다. 통과 표시는 브라우저를 닫으면 사라지는 쿠키에 둔다 */
const LOCK = "woori_manage_lock_v1", PASS = "woori_manage_open", ROUNDS = 310000;
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const cookie = v => { document.cookie = `${PASS}=${v}; path=${location.pathname}; SameSite=Strict${location.protocol === "https:" ? "; Secure" : ""}${v ? "" : "; max-age=0"}`; };
const isOpen = () => document.cookie.split("; ").includes(`${PASS}=1`);
const getLock = () => { try { const l = JSON.parse(localStorage.getItem(LOCK)); return l && l.salt && l.hash && l.rounds ? l : null; } catch { return null; } };
async function mix(pw, salt, rounds) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  return b64(new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, k, 256)));
}
function deviceView() {
  app.innerHTML = `<div class="c" style="text-align:center;padding:48px 20px"><h1 style="font-size:32px;line-height:1.5;word-break:keep-all">매물 관리는 사무실 컴퓨터에서 열어 주세요</h1></div>
    <p style="text-align:center"><button data-reg style="font-size:15px;font-weight:400;padding:8px 12px">이 컴퓨터를 처음 등록하기</button></p>`;
}
function setView(err) {
  app.innerHTML = `<h1>매물 관리</h1><form class="c" id="sf"><h2>앞으로 쓸 비밀번호를 정해 주세요</h2><p class="m">같은 번호를 두 번 넣으세요. 숫자 4자리도 됩니다.</p>
    <label>비밀번호<input name="a" type="password" autocomplete="off" required minlength="4"></label><div style="height:14px"></div><label>한 번 더<input name="b" type="password" autocomplete="off" required></label>
    <p class="w" role="alert">${esc(err || "")}</p><button class="p big">정하기</button></form>`;
  const f = $("#sf"); f.a.focus();
  f.onsubmit = async e => {
    e.preventDefault(); const a = f.a.value; if (getLock()) return gate(); if (a !== f.b.value) return setView("두 번호가 서로 다릅니다. 다시 넣어 주세요.");
    busy("잠시만 기다려 주세요…");
    try { const salt = crypto.getRandomValues(new Uint8Array(16)); localStorage.setItem(LOCK, JSON.stringify({ salt: b64(salt), rounds: ROUNDS, hash: await mix(a, salt, ROUNDS) })); cookie("1"); busy(""); start(); }
    catch { busy(""); setView("비밀번호를 저장하지 못했습니다. 다시 해 주세요."); }
  };
}
function lockView(err) {
  app.innerHTML = `<h1>매물 관리</h1><form class="c" id="lf"><h2>관리자 비밀번호를 넣으면 매물 목록이 나옵니다</h2><label>비밀번호<input name="a" type="password" autocomplete="off" required></label><p class="w" role="alert">${esc(err || "")}</p><button class="p big">들어가기</button></form>`;
  const f = $("#lf"); f.a.focus();
  f.onsubmit = async e => {
    e.preventDefault(); const l = getLock(); if (!l) return gate(); busy("확인하는 중입니다…"); let ok = false;
    try { ok = await mix(f.a.value, unb64(l.salt), l.rounds) === l.hash; } catch { }
    busy(""); if (!ok) return lockView("비밀번호가 다릅니다"); cookie("1"); start();
  };
}
/* 등록 안 된 기기 → 안내, 비밀번호 없음 → 정하기, 있음 → 묻기, 이미 통과 → 매물 목록 */
function gate() { if (!getKey()) return deviceView(); if (!getLock()) return setView(); return isOpen() ? start() : lockView(); }

function keyView(err) {
  app.innerHTML = `<h1>매물 관리</h1><p class="m">처음 한 번만 하시면 됩니다.</p><form class="c" id="kf"><h2>홈페이지 열쇠 넣기</h2>
    <p class="m">이 컴퓨터에서 홈페이지에 매물을 올릴 수 있게 하는 열쇠입니다. 이 컴퓨터에만 저장됩니다.</p>
    <label>열쇠<input name="k" type="password" autocomplete="off" required></label><p class="w" role="alert">${esc(err || "")}</p><button class="p big">시작하기</button></form>`;
  $("#kf").onsubmit = async e => {
    e.preventDefault(); const k = e.target.k.value.trim(); busy("열쇠를 확인하는 중입니다…");
    try { const r = await gh("", {}, k).then(r => r.json()); if (!r.permissions || !r.permissions.push) throw new Error("이 열쇠에는 올리는 권한이 없습니다."); localStorage.setItem(KEY, k); busy(""); gate(); }
    catch (x) { busy(""); keyView(x.status === 401 ? "열쇠가 맞지 않거나 기한이 지났습니다." : x.status === 403 || x.status === 404 ? "이 열쇠로는 홈페이지에 올릴 수 없습니다." : x.message); }
  };
}
/* 방문자 수: stats 가지의 stats.json을 읽어 보여 주기만 한다. 못 읽으면 아무것도 안 보인다 */
let visits = null, visitsAt = 0;
async function showVisits() {
  const draw = () => {
    const box = $("#visits"), v = visits; if (!box || !v) return;
    const n = x => (Number(x) || 0).toLocaleString("ko-KR"), md = v.date.slice(5).split("-").map(Number);
    const isToday = v.date === new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
    box.innerHTML = `<b>방문자</b> ${isToday ? "오늘" : `${md[0]}월 ${md[1]}일`} <b>${n(v.today)}명</b> · ${isToday ? "어제" : "그 전날"} <b>${n(v.yesterday)}명</b> · 최근 7일 <b>${n(v.week)}명</b>${v.phone ? ` · 전화 누름 <b>${n(v.phone)}번</b>` : ""}`
      + ((v.top || []).length ? `<br><span class="m">많이 본 매물: ${v.top.map(t => `${esc(t.title)} (${n(t.count)})`).join(", ")}</span>` : "") + `<br><span class="done">${esc(v.time)} 기준 · 한 시간쯤마다 바뀝니다</span>`;
    box.hidden = false;
  };
  draw();
  if (Date.now() - visitsAt < 3e5) return; visitsAt = Date.now();
  try { visits = await (await gh("/contents/stats.json?ref=stats", { headers: { Accept: "application/vnd.github.raw+json" } })).json(); draw(); } catch { }
}
function listView() {
  const bad = items.filter(x => warn(x).length).length, done = saved; saved = false; dirty = () => false; tabs("list");
  app.innerHTML = `${done ? `<div id="saved" role="status">저장했습니다. 1~3분 뒤 손님 화면에 보입니다.</div>` : ""}<h1>매물 관리</h1><p class="m">${online ? `손님 화면에 매물 ${items.length}건이 올라가 있습니다. 저장하면 바로 손님 화면에 올라갑니다.` : `이 컴퓨터에만 있는 매물 ${items.length}건입니다. 아직 손님 화면에는 없습니다.`}</p>
    <div class="c" id="visits" hidden></div>
    ${!online && items.length ? `<div class="c"><h2>처음 한 번, 손님 화면에 올리기</h2><p class="m">아래 매물을 살펴보시고, 손님에게 보이면 안 되는 내용은 <b>수정</b>에서 지우세요.${bad ? ` 확인이 필요한 매물이 <b>${bad}건</b> 있습니다.` : ""}</p><button class="p big" data-all>매물 ${items.length}건 손님 화면에 올리기</button></div>` : ""}
    <div class="c">
    ${items.map(x => { const w = warn(x); return `<div class="r">${x.imgs[0] ? `<img src="${esc(src(x.imgs[0]))}" alt="">` : `<span class="n"></span>`}<div><b>${esc(x.title)}</b>${x.status === "done" ? ` <span class="done">[계약완료]</span>` : ""}<br><span class="m">${esc(price(x))} · 사진 ${x.imgs.length}장</span>${w.length ? `<br><span class="w">확인: ${w.join(", ")}처럼 보이는 글자가 있습니다</span>` : ""}${missing(x).length ? `<br><span class="miss">빠진 칸: ${missing(x).join(", ")}</span>` : ""}</div>
      <div class="a"><button data-ed="${x.id}">수정</button><button data-dn="${x.id}">${x.status === "done" ? "다시 진행" : "계약완료"}</button><button class="d" data-rm="${x.id}">삭제</button></div></div>`; }).join("") || `<p class="m">아직 매물이 없습니다.</p>`}</div>
    <p class="m"><a href="./" target="_blank" rel="noopener"${IN ? " hidden" : ""}>손님 화면 보기</a> · <button data-out style="font-size:15px;padding:6px 10px">이 컴퓨터 등록 지우기</button></p>`;
  if (done) scrollTo(0, 0);
  showVisits();
}
function formView(id) {
  edit = id; const x = id ? items.find(i => i.id === id) : { region: REGIONS[0], type: TYPES[4], deal: "임대", moveIn: "협의", imgs: [] }; draft = [...x.imgs];
  const opt = (a, v) => (v && !a.includes(v) ? [v, ...a] : a).map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("");
  const t = (n, l, ph = "") => `<label data-cell="${n}">${l}<input name="${n}" value="${esc(x[n])}" placeholder="${ph}"></label>`;
  const m = (n, l, ph) => `<label>${l}<input name="${n}" inputmode="numeric" autocomplete="off" data-m value="${x[n] ? Number(x[n]).toLocaleString("ko-KR") : ""}" placeholder="${ph}"><small data-a="${n}">${x[n] ? won(x[n]) : ""}</small></label>`;
  app.innerHTML = `<h1>${id ? "매물 수정" : "새 매물 등록"}</h1><p class="m">손님 이름과 전화번호, 정확한 번지와 호수는 적지 마세요.</p><form class="c" id="f"><div class="g">
    <label class="f">매물 제목<input name="title" required value="${esc(x.title)}"></label>
    <label>지역<select name="region">${opt(REGIONS, x.region)}</select></label><label>업종<select name="type">${opt(TYPES, x.type)}</select></label>
    <label>거래<select name="deal">${opt(["임대", "양도", "매매"], x.deal)}</select></label>${t("addr", "소재지 (동까지만)", "대구 중구 공평동")}
    ${m("deposit", "보증금 (매매는 매매가)", "30000000")}${m("rent", "월세", "1500000")}${m("premium", "권리금 (없으면 비움)", "50000000")}
    <label>면적 종류<select name="areaKind">${opt(KINDS, x.areaKind || KINDS[0])}</select><small>토지는 '대지면적'을 고르세요</small></label>
    <label data-cell="size">면적 (㎡)<input name="size" type="number" step="0.01" min="0" value="${x.areaUnit === "m2" ? esc(x.size) : ""}" placeholder="138.01"><small>${x.size && x.areaUnit !== "m2" ? `예전 값은 ${esc(x.size)}평입니다. 건축물대장의 ㎡ 값을 넣어 주세요.` : "건축물대장에 적힌 ㎡ 값 그대로"}</small></label>
    ${t("floor", "해당 층", "1층")}${t("total", "총 층수", "5층")}${t("maint", "관리비")}${t("parking", "주차")}
    <details class="f more"><summary>더 적기 <span>건축물 용도 · 사용승인일 · 화장실 수 · 방향 등</span> <b id="left"></b></summary><div class="g">
    <label data-only="land">대지면적 (㎡, 따로 적을 때)<input name="landSize" type="number" step="0.01" min="0" value="${esc(x.landSize)}" placeholder="384.5"></label>${t("areaNote", "면적 덧붙임 (없으면 비움)", "지하 153.26㎡")}
    <label class="f"><input type="checkbox" name="areaApprox"${x.areaApprox ? " checked" : ""}>정확한 ㎡를 아직 모름 (손님 화면에 '약'을 붙임)</label>
    ${t("use", "건축물 용도", "제1종 근린생활시설")}${t("moveIn", "입주가능일", "협의")}${t("direction", "방향 (주된 출입구 기준)", "남향")}${t("approved", "사용승인일", "2015년 6월 29일")}${t("toilets", "화장실 수", "1개")}
    </div></details>
    <label class="f">물건 상세<textarea name="detail" rows="9">${esc(x.detail)}</textarea></label>
    <div class="f"><label>사진 (여러 장 한 번에 고를 수 있습니다)<input name="file" type="file" accept="image/*" multiple></label><div class="ph" id="ph"></div></div>
    <label class="f"><input type="checkbox" name="isNew"${x.isNew ? " checked" : ""}>새 매물(NEW) 표시</label></div>
    <div class="save"><button class="p">저장</button><button type="button" data-back>취소</button></div></form>`;
  photos(); scrollTo(0, 0);
  const f = $("#f");
  const now = () => JSON.stringify([...new FormData(f)].filter(([k]) => k !== "file")), text0 = now(), imgs0 = [...draft];
  dirty = () => now() !== text0 || draft.length !== imgs0.length || draft.some((s, i) => s !== imgs0[i]); tabs(id ? "edit" : "new");
  /* 빈 칸은 빨갛게, 토지를 고르면 필요 없는 칸은 감춘다 */
  const cells = () => {
    const land = f.areaKind.value === "대지면적";
    f.querySelectorAll("[data-cell]").forEach(l => {
      const k = l.dataset.cell, i = l.querySelector("input"); l.hidden = land && NOT_LAND.includes(k);
      l.classList.toggle("empty", CELLS.some(c => c[0] === k) && !(land && LAND_OK.includes(k)) && (!i.value.trim() || (k === "maint" && i.value.trim() === "0") || (k === "size" && !(+i.value > 0))));
    });
    f.querySelector("[data-only]").hidden = land;
    const n = f.querySelectorAll(".more .empty:not([hidden])").length; $("#left").textContent = n ? `안 적은 칸 ${n}개` : "";
  };
  f.addEventListener("input", cells); f.addEventListener("change", cells); cells();
  f.querySelectorAll("[data-m]").forEach(i => i.oninput = () => { const v = digits(i.value); i.value = v ? v.toLocaleString("ko-KR") : ""; f.querySelector(`[data-a="${i.name}"]`).textContent = v ? won(v) : ""; });
  f.file.onchange = async () => {
    const fs = [...f.file.files], room = MAX - draft.length; let bad = 0; busy("사진을 줄이는 중입니다…");
    for (const p of fs.slice(0, room)) { const s = await shrink(p); s ? draft.push(s) : bad++; }
    busy(""); f.file.value = ""; photos();
    if (bad) say(`${bad}장은 열 수 없는 사진이라 빠졌습니다. JPG나 PNG로 올려 주세요.`); else if (fs.length > room) say(`사진은 매물 하나에 ${MAX}장까지입니다.`);
  };
  f.onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f).entries());
    const rec = clean({ ...(id ? x : { id: Date.now(), status: "ok" }), title: d.title.trim(), region: d.region, type: d.type, deal: d.deal, addr: d.addr.trim(), deposit: digits(d.deposit), rent: digits(d.rent), premium: digits(d.premium), unit: "won", size: +d.size || 0, areaUnit: "m2", areaKind: d.areaKind, areaApprox: !!d.areaApprox, areaNote: d.areaNote.trim(), landSize: +d.landSize || 0, floor: d.floor.trim(), total: d.total.trim(), maint: d.maint.trim(), parking: d.parking.trim(), use: d.use.trim(), moveIn: d.areaKind === "대지면적" ? "" : d.moveIn.trim(), direction: d.direction.trim(), approved: d.approved.trim(), toilets: d.toilets.trim(), detail: d.detail.trim(), isNew: !!d.isNew, imgs: [...draft] });
    const w = warn(rec); if (w.length && !confirm(`${w.join(", ")}처럼 보이는 글자가 있습니다.\n손님에게 보여도 괜찮으면 확인을 누르세요.`)) return;
    const next = id ? items.map(i => i.id === id ? rec : i) : [rec, ...items];
    if (!online && id) { items = next; say("고쳤습니다. 아직 손님 화면에는 안 올라갔습니다."); return listView(); }
    if (!online && items.length) return say("먼저 지금 있는 매물을 손님 화면에 올려 주세요.");
    if (await publish(next, `매물 ${id ? "수정" : "등록"}: ${rec.title}`)) listView();
  };
}
function photos() { $("#ph").innerHTML = draft.map((s, i) => `<figure><img src="${esc(src(s))}" alt="사진 ${i + 1}"><button type="button" data-top="${i}"${i ? "" : " disabled"}>${i ? "대표로" : "대표"}</button> <button type="button" class="d" data-cut="${i}">빼기</button></figure>`).join(""); }
function shrink(file) {
  return new Promise(res => { const r = new FileReader(); r.onerror = () => res(null);
    r.onload = () => { const im = new Image(); im.onerror = () => res(null); im.onload = () => { const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .8)); }; im.src = r.result; }; r.readAsDataURL(file); });
}
app.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if ($("#saved")) $("#saved").remove();
  if ("reg" in d) return keyView();
  if ("new" in d) { if (!online && items.length) return say("먼저 지금 있는 매물을 손님 화면에 올려 주세요."); return formView(null); }
  if (d.ed) return formView(+d.ed); if ("back" in d) return listView();
  if (d.top) { draft.unshift(...draft.splice(+d.top, 1)); return photos(); } if (d.cut) { draft.splice(+d.cut, 1); return photos(); }
  if ("all" in d) { const n = items.filter(x => warn(x).length).length; if (confirm(`${n ? `확인이 필요한 매물이 ${n}건 있습니다.\n` : ""}매물 ${items.length}건을 손님 화면에 올릴까요?`) && await publish(items, `매물 ${items.length}건 처음 올리기`)) listView(); return; }
  if (d.dn || d.rm) {
    const id = +(d.dn || d.rm), x = items.find(i => i.id === id); if (d.rm && !confirm(`"${x.title}"\n이 매물을 내릴까요?`)) return;
    const next = d.rm ? items.filter(i => i.id !== id) : items.map(i => i.id === id ? { ...i, status: i.status === "done" ? "ok" : "done" } : i);
    if (!online) { items = next; return listView(); }
    if (await publish(next, `매물 ${d.rm ? "내림" : "상태 변경"}: ${x.title}`)) listView(); return;
  }
  if ("out" in d && confirm("이 컴퓨터의 등록을 지울까요? 다시 쓰려면 처음부터 등록해야 합니다. 매물은 그대로 있습니다.")) { localStorage.removeItem(KEY); localStorage.removeItem(LOCK); cookie(""); gate(); }
});
async function start() {
  busy("매물을 불러오는 중입니다…");
  try { const o = await readOnline(); online = o !== null; items = o !== null ? o : local(); busy(""); listView(); }
  catch (e) { busy(""); if (e.status === 401) { app.innerHTML = `<h1>매물 관리</h1><div class="c"><p>이 컴퓨터의 등록 기한이 지났습니다.</p><button class="p" data-reg>이 컴퓨터를 다시 등록하기</button></div>`; return; } app.innerHTML = `<h1>매물 관리</h1><div class="c"><p>${esc(e.message)}</p><button class="p" id="re">다시 하기</button></div>`; $("#re").onclick = start; }
}
gate();
})();
