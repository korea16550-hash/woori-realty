/* 우리공인중개사사무소 — 매물·매거진·상담·관리자 (localStorage 저장) */
(() => {
/* 2026-12-07 현장 최종 확정안: 권역 4가지 · 업종 5가지 */
const REGIONS = ["전체", "동성로, 반월당, 교동", "대구전지역", "서울,경기", "부산 및 전국"];
const TYPES = ["카페·디저트", "음식점·주점", "뷰티·패션·판매업", "병원·학원", "업종무관"];
/* 예전 이름으로 저장된 매물을 새 이름으로 옮김 */
const REGION_MAP = { "동성로·공평동": "동성로, 반월당, 교동", "반월당·교동": "동성로, 반월당, 교동", "대구 전역": "대구전지역", "서울·수도권": "서울,경기", "부산·전국": "부산 및 전국" };
const TYPE_MAP = { "뷰티·패션": "뷰티·패션·판매업", "병의원·학원": "병원·학원" };
const MAX_PHOTOS = 20;
const PW = "4989";
const SAMPLE = [];

const K = { items: "woori_items_v1", inq: "woori_inquiries_v1", cfg: "woori_config_v1" };

const POSTS = [
  { k: "동성로 트렌드", cls: "", t: "동성로, 이제는 '골목'이 답이다", p: "큰길 1층만 고집하기보다 골목 안 개성 있는 공간을 찾는 창업자가 늘고 있어요.",
    body: `<ol><li><b>골목 상권</b> — 큰길보다 임대료 부담이 덜하고, 개성 있는 가게가 모이면 그 자체로 찾아오는 이유가 됩니다.</li><li><b>2층·통창</b> — 사진이 잘 나오는 채광 좋은 2층은 카페·디저트 업종에서 1층의 대안이 됩니다.</li><li><b>체류형 업종</b> — 쇼핑만이 아니라 머물고 경험하는 업종(카페·공방·체험)이 상권을 살립니다.</li></ol><p class="src">현장 상담 경험을 바탕으로 한 일반적인 경향이며, 매물마다 직접 확인이 필요합니다.</p>` },
  { k: "체크리스트", cls: "em", t: "권리금 계약 전 꼭 확인할 7가지", p: "권리금은 돌려받는 돈이 아닙니다. 계약 전 이 7가지만은 꼭 확인하세요.",
    body: `<ol><li><b>권리금 구성</b> — 시설·영업·바닥 권리금을 나눠서 근거를 물어보세요.</li><li><b>시설 목록</b> — 넘겨받는 시설을 목록과 사진으로 남기세요.</li><li><b>실제 매출</b> — 카드 매출·부가세 신고 자료로 확인하세요.</li><li><b>남은 임대 기간</b> — 건물주와 새 임대차 계약이 가능한지 먼저 확인하세요.</li><li><b>건물주 동의</b> — 업종 변경·인테리어 공사 가능 여부를 확인하세요.</li><li><b>원상복구 범위</b> — 나갈 때 어디까지 되돌려야 하는지 특약으로 정하세요.</li><li><b>인허가</b> — 내 업종으로 영업 신고·허가가 되는 건물인지 건축물대장을 확인하세요.</li></ol><p class="src">일반적인 안내이며, 구체적인 사안은 상담으로 함께 확인해 드립니다.</p>` },
  { k: "법률 상식", cls: "dark", t: "상가 임차인이 알아 두면 좋은 권리", p: "계약갱신요구권, 권리금 회수 기회 보호 — 이름은 어렵지만 내용은 간단해요.",
    body: `<ul><li><b>계약갱신요구권</b> — 상가건물 임대차보호법에 따라 임차인은 일정 기간(최초 계약 포함 최대 10년) 안에서 계약 갱신을 요구할 수 있습니다(법정 예외 사유 제외).</li><li><b>권리금 회수 기회 보호</b> — 임대인은 정당한 사유 없이 임차인이 주선한 신규 임차인과의 계약을 방해해서는 안 됩니다.</li><li><b>확정일자</b> — 보증금 보호를 위해 사업자등록과 함께 확정일자를 받아 두세요.</li></ul><p class="src">요약 안내입니다. 적용 범위와 예외는 법령 원문과 전문가 상담으로 확인하세요.</p>` },
  { k: "전국 상권", cls: "", t: "성수·서면, 대구 창업자가 보는 이유", p: "브랜드를 알리는 팝업, 두 번째 매장 — 다른 도시 상권을 보는 시각.",
    body: `<ul><li><b>서울 성수동</b> — 짧은 기간 브랜드를 알리는 팝업 매장 수요가 꾸준한 지역입니다. 단기 계약 조건을 꼼꼼히 보세요.</li><li><b>부산 서면</b> — 지하철 환승과 젊은 유동 인구가 겹치는 부산 대표 번화가입니다. 코너·가시성이 임대료를 좌우합니다.</li><li><b>대구에서 시작해 확장</b> — 동성로에서 검증한 메뉴·콘셉트를 다른 도시로 옮길 때 현지 파트너 중개사와 연결해 드립니다.</li></ul><p class="src">일반적인 상권 특징 소개이며, 시점에 따라 달라질 수 있습니다.</p>` },
  { k: "창업 준비", cls: "", t: "보증금·월세 말고 숨은 비용 5가지", p: "관리비·인테리어·간판·인허가·중개보수까지, 처음 예산에 넣어 두세요.",
    body: `<ol><li><b>관리비</b> — 공용 전기·청소·엘리베이터 비용이 따로 나오는지 확인하세요.</li><li><b>인테리어·철거</b> — 이전 시설 철거 비용까지 견적에 넣으세요.</li><li><b>간판</b> — 건물 규정과 지자체 옥외광고물 기준을 확인하세요.</li><li><b>인허가·소방</b> — 업종에 따라 소방 시설 공사가 필요할 수 있습니다.</li><li><b>중개보수</b> — 법정 상한 안에서 계약 전에 미리 안내해 드립니다.</li></ol>` },
  { k: "우리 사무소", cls: "em", t: "처음 상담, 이렇게 진행돼요", p: "전화 한 통이면 충분해요. 업종·예산만 알려 주시면 맞는 자리를 추려 드립니다.",
    body: `<ol><li><b>전화·문의 남기기</b> — 업종, 지역, 예산만 알려 주세요.</li><li><b>매물 추리기</b> — 조건에 맞는 자리를 미리 골라 둡니다.</li><li><b>함께 현장 보기</b> — 유동 인구 시간대에 맞춰 같이 둘러봅니다.</li><li><b>서류 확인·계약</b> — 등기부·건축물대장·특약을 함께 읽고 계약합니다.</li></ol>` },
];

/* ---------- 저장소 ---------- */
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast("저장 공간이 가득 찼어요. 사진 크기를 줄여 주세요."); return false; } };
let items = (load(K.items, null) || []).filter(x => !x.sample);
/* 예전 형식(만 원 단위·사진 1장·담당자 한줄평·옛 권역 이름) → 새 형식(원 단위·사진 여러 장·물건상세) */
function migrate(list) {
  let changed = false;
  list.forEach(x => {
    if (REGION_MAP[x.region]) { x.region = REGION_MAP[x.region]; changed = true; }
    if (TYPE_MAP[x.type]) { x.type = TYPE_MAP[x.type]; changed = true; }
    if (x.unit !== "won") { ["deposit", "rent", "premium"].forEach(k => { x[k] = (Number(x[k]) || 0) * 10000; }); x.unit = "won"; changed = true; }
    if (!Array.isArray(x.imgs)) { x.imgs = x.img ? [x.img] : []; delete x.img; changed = true; }
    if (x.detail === undefined) { x.detail = x.say || ""; delete x.say; changed = true; }
  });
  return changed;
}
let cfg = load(K.cfg, { regNo: "" });
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* 원 단위 금액 → 한국식 표기: 150000000 → "1억 5,000만원", 700000 → "70만원", 1234500 → "123만 4,500원" */
const won = v => {
  v = Math.round(Number(v) || 0); if (v <= 0) return "0원";
  const eok = Math.floor(v / 1e8), man = Math.floor((v % 1e8) / 1e4), rest = v % 1e4, p = [];
  if (eok) p.push(eok.toLocaleString("ko-KR") + "억");
  if (man) p.push(man.toLocaleString("ko-KR") + "만");
  if (rest) p.push(rest.toLocaleString("ko-KR"));
  return p.join(" ") + "원";
};
const digits = s => Number(String(s ?? "").replace(/[^\d]/g, "")) || 0;
const cover = x => (x.imgs && x.imgs[0]) || "";
if (migrate(items)) save(K.items, items);
const ICON = {
  prev: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
  next: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
  photo: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="1"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>`,
};
const priceLine = x => x.deal === "매매" ? `매매 ${won(x.deposit)}` : `보증 ${won(x.deposit)} / 월 ${won(x.rent)}`;
const premLine = x => x.deal === "매매" ? "" : (Number(x.premium) ? `권리 ${won(x.premium)}` : "무권리");
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 2600); }

/* ---------- 필터 ---------- */
const state = { region: "전체", type: "전체", budget: 0 };
function renderFilters() {
  $("#regionTabs").innerHTML = REGIONS.map(r => `<button class="tab ${r === state.region ? "on" : ""}" data-r="${r}">${r}</button>`).join("");
  $("#typeChips").innerHTML = ["전체", ...TYPES].map(t => `<button class="chip ${t === state.type ? "on" : ""}" data-t="${t}">${t === "전체" ? "전체 업종" : t}</button>`).join("");
}
function renderGrid() {
  const list = items.filter(x => (state.region === "전체" || x.region === state.region) && (state.type === "전체" || x.type === state.type)
    && (!state.budget || Number(x.deposit) <= state.budget))
    .sort((a, b) => (a.status === "done") - (b.status === "done") || (b.isNew === true) - (a.isNew === true));
  $("#grid").innerHTML = list.map(x => `
    <article class="item ${x.status === "done" ? "is-done" : ""}" data-id="${x.id}" tabindex="0">
      <div class="ph ${cover(x) ? "" : "none"}">${cover(x) ? `<img src="${esc(cover(x))}" alt="${esc(x.title)}" loading="lazy">` : `<span>사진 준비 중</span>`}
        <span class="badge ${x.status === "done" ? "done" : ""}">${x.status === "done" ? "계약완료" : esc(x.deal)}</span>${x.sample ? `<span class="tag-sample">예시</span>` : ""}
        ${x.imgs && x.imgs.length > 1 ? `<span class="ph-count">${ICON.photo}${x.imgs.length}</span>` : ""}</div>
      <div class="bd"><h3>${esc(x.title)}</h3>
        <p class="line">${esc(x.deal)} · ${esc(x.region)} · ${esc(x.floor)} · ${esc(x.size)}평</p>
        <p class="pr">${priceLine(x)}${premLine(x) ? ` / ${premLine(x)}` : ""}</p></div>
    </article>`).join("");
  const none = items.length === 0;
  $("#empty").hidden = list.length > 0;
  $("#emptyMsg").textContent = none ? "공개 중인 매물은 전화로 먼저 안내해 드립니다. 업종과 지역만 말씀해 주세요." : "조건에 맞는 매물이 아직 없습니다. 전화 주시면 먼저 연락드립니다.";
  $("#regionTabs").hidden = $("#typeChips").hidden = none;
  observe();
}
document.addEventListener("click", e => {
  const r = e.target.closest("[data-r]"); if (r) { state.region = r.dataset.r; renderFilters(); renderGrid(); }
  const t = e.target.closest("[data-t]"); if (t) { state.type = t.dataset.t; renderFilters(); renderGrid(); }
  const it = e.target.closest(".item"); if (it) openDetail(+it.dataset.id);
  const po = e.target.closest(".post"); if (po) openPost(+po.dataset.i);
  if (e.target.matches("[data-close]") || e.target.classList.contains("modal")) closeModal(e.target.closest(".modal"));
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") document.querySelectorAll(".modal:not([hidden])").forEach(closeModal);
  if (e.key === "Enter" && e.target.classList?.contains("item")) openDetail(+e.target.dataset.id);
});


/* ---------- 모달 ---------- */
function openModal(id) { const m = $(id); m.hidden = false; document.body.style.overflow = "hidden"; }
function closeModal(m) { if (!m) return; m.hidden = true; if (!document.querySelector(".modal:not([hidden])")) document.body.style.overflow = ""; }
function openDetail(id) {
  const x = items.find(i => i.id === id); if (!x) return;
  const imgs = x.imgs || [], n = imgs.length;
  const gal = !n ? `<div class="ph none"><span>사진 준비 중</span></div>` : `<div class="gal-wrap">
      <div class="gal" id="gal">
        <div class="gal-track" id="galTrack" tabindex="0" aria-label="매물 사진 ${n}장, 옆으로 넘겨 보세요">${imgs.map((s, i) =>
          `<img src="${esc(s)}" alt="${esc(x.title)} 사진 ${i + 1}/${n}" ${i ? `loading="lazy"` : ""}>`).join("")}</div>
        ${n > 1 ? `<button class="gal-nav prev" data-gal="-1" aria-label="이전 사진">${ICON.prev}</button>
        <button class="gal-nav next" data-gal="1" aria-label="다음 사진">${ICON.next}</button>
        <span class="gal-count" id="galCount">1 / ${n}</span>` : ""}
      </div>
      ${n > 1 ? `<div class="gal-thumbs">${imgs.map((s, i) => `<button class="${i ? "" : "on"}" data-gi="${i}" aria-label="사진 ${i + 1} 보기"><img src="${esc(s)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
    </div>`;
  $("#detailBody").innerHTML = `<div class="dt">${gal}
    <div><span class="meta">${esc(x.region)} · ${esc(x.type)}</span><h3>${esc(x.title)}</h3>
    ${x.status === "done" ? `<p class="badge done" style="position:static;display:inline-block">계약완료된 매물입니다</p>` : ""}
    <table>
      <tr><th>거래 형태</th><td>${esc(x.deal)}</td></tr>
      <tr><th>금액</th><td>${priceLine(x)} ${premLine(x) ? "· " + premLine(x) : ""}</td></tr>
      <tr><th>소재지</th><td>${esc(x.addr)} (상세 주소는 상담 시 안내)</td></tr>
      <tr><th>전용면적</th><td>${esc(x.size)}평 (약 ${(x.size * 3.3058).toFixed(1)}㎡)</td></tr>
      <tr><th>해당층/총층</th><td>${esc(x.floor)} / ${esc(x.total)}</td></tr>
      <tr><th>관리비</th><td>${esc(x.maint || "문의")}</td></tr>
      <tr><th>주차</th><td>${esc(x.parking || "문의")}</td></tr>
    </table>
    ${x.detail ? `<div class="detail-text"><b>물건상세</b><p>${esc(x.detail)}</p></div>` : ""}
    ${x.sample ? `<p class="muted tiny" style="margin-top:8px">※ 홈페이지 예시 매물입니다.</p>` : ""}
    <div class="cta"><a class="btn-main" href="tel:0534284989">전화 문의</a><button class="btn-ghost" id="askThis">이 매물 문의 남기기</button></div></div></div>`;
  $("#askThis").onclick = () => { closeModal($("#detail")); openModal("#quick"); $("#quickForm").memo.value = `[${x.id}번] ${x.title} 문의`; };
  openModal("#detail");
  bindGallery();
}
/* 상세 사진 갤러리: 손가락으로 넘기기(스크롤 스냅) + 좌우 버튼 + 썸네일 + 키보드 화살표 */
function bindGallery() {
  const track = $("#galTrack"); if (!track) return;
  const n = track.children.length;
  const cur = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
  const go = i => track.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const sync = () => {
    const i = cur();
    if ($("#galCount")) $("#galCount").textContent = `${i + 1} / ${n}`;
    document.querySelectorAll(".gal-thumbs button").forEach((b, k) => b.classList.toggle("on", k === i));
  };
  track.addEventListener("scroll", () => { clearTimeout(sync.h); sync.h = setTimeout(sync, 60); }, { passive: true });
  document.querySelectorAll("[data-gal]").forEach(b => b.onclick = () => go(cur() + Number(b.dataset.gal)));
  document.querySelectorAll("[data-gi]").forEach(b => b.onclick = () => go(Number(b.dataset.gi)));
  track.onkeydown = e => { if (e.key === "ArrowRight") { e.preventDefault(); go(cur() + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur() - 1); } };
}
function openPost(i) { const p = POSTS[i]; $("#detailBody").innerHTML = `<div class="read"><span class="meta">${p.k}</span><h3>${p.t}</h3>${p.body}</div>`; openModal("#detail"); }
$("#quickBtn").onclick = () => openModal("#quick");

/* ---------- 매거진 ---------- */
$("#mag").innerHTML = POSTS.map((p, i) => `<article class="post ${p.cls}" data-i="${i}"><span class="k">${p.k}</span><h4>${p.t}</h4><p>${p.p}</p><span class="more" aria-hidden="true">→</span></article>`).join("");

/* ---------- 문의 폼 ---------- */
function bindForm(sel, kind, done) {
  $(sel).addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    const inq = load(K.inq, []); inq.unshift({ kind, at: new Date().toLocaleString("ko-KR"), ...data }); save(K.inq, inq);
    e.target.reset(); closeModal(e.target.closest(".modal")); toast(done);
  });
}
bindForm("#findForm", "맞춤 상가 찾기", "의뢰가 접수됐어요. 빠르게 연락드릴게요!");
bindForm("#sellForm", "매물 내놓기", "매물 접수 완료! 확인 후 연락드릴게요.");
bindForm("#quickForm", "빠른 문의", "문의가 접수됐어요. 곧 연락드릴게요!");

/* ---------- 관리자 ---------- */
let adminTab = "list", editing = null;
let draftImgs = [], draftFor = null;   /* 등록·수정 중인 매물의 사진 목록 (저장 전) */
$("#adminBtn").onclick = () => {
  if (sessionStorage.getItem("woori_admin") === "1") return openAdmin();
  $("#adminBody").innerHTML = `<h3>관리자 로그인</h3><p class="muted">대표님 전용 메뉴입니다.</p>
    <form class="form" id="pwForm" style="margin-top:14px"><label>비밀번호<input type="password" inputmode="numeric" name="pw" autofocus required></label><button class="btn-main">들어가기</button></form>`;
  openModal("#admin");
  $("#pwForm").onsubmit = e => { e.preventDefault(); if (e.target.pw.value === PW) { sessionStorage.setItem("woori_admin", "1"); openAdmin(); } else toast("비밀번호가 맞지 않아요"); };
};
function openAdmin() {
  const inq = load(K.inq, []);
  const tabs = `<div class="adm-tabs">${[["list", "매물 관리"], ["form", editing ? "매물 수정" : "새 매물 등록"], ["inq", `문의함 (${inq.length})`], ["set", "설정"]]
    .map(([k, n]) => `<button class="${adminTab === k ? "btn-main" : "btn-ghost"} sm" data-at="${k}" style="padding:9px 14px">${n}</button>`).join("")}</div>`;
  let body = "";
  if (adminTab === "list") {
    body = `<div class="adm-list">${items.map(x => `<div class="adm-row"><img src="${esc(cover(x))}" alt="">
      <div><b>${esc(x.title)}</b>${x.sample ? ` <span class="muted tiny">(예시)</span>` : ""}<br><span class="muted tiny">${esc(x.region)} · ${priceLine(x)} · ${x.status === "done" ? "계약완료" : "진행 중"}</span></div>
      <div class="acts"><button class="btn-ghost sm" data-edit="${x.id}">수정</button>
      <button class="btn-ghost sm" data-done="${x.id}">${x.status === "done" ? "진행 중으로" : "계약완료"}</button>
      <button class="btn-danger" data-del="${x.id}">삭제</button></div></div>`).join("") || `<p class="muted">등록된 매물이 없어요.</p>`}</div>
      <button class="btn-main" data-at="form">+ 새 매물 등록</button>`;
  } else if (adminTab === "form") {
    const x = editing ? items.find(i => i.id === editing) : { region: REGIONS[1], type: TYPES[0], deal: "임대", imgs: [] };
    if (draftFor !== (editing || "new")) { draftImgs = [...(x.imgs || [])]; draftFor = editing || "new"; }
    const opt = (arr, v) => (v && !arr.includes(v) ? [v, ...arr] : arr).map(a => `<option ${a === v ? "selected" : ""}>${esc(a)}</option>`).join("");
    const money = (name, label, v, ph) => `<label>${label}<input name="${name}" inputmode="numeric" autocomplete="off" data-money value="${v ? Number(v).toLocaleString("ko-KR") : ""}" placeholder="${ph}"><small class="amt" data-amt="${name}">${v ? won(v) : ""}</small></label>`;
    body = `<form class="form" id="itemForm"><div class="adm-grid">
      <label class="full">매물 제목<input name="title" required value="${esc(x.title)}" placeholder="예: 동성로 1층 무권리 상가"></label>
      <label>권역<select name="region">${opt(REGIONS.slice(1), x.region)}</select></label>
      <label>업종<select name="type">${opt(TYPES, x.type)}</select></label>
      <label>거래 형태<select name="deal">${opt(["임대", "양도", "매매"], x.deal)}</select></label>
      <label>소재지(동까지)<input name="addr" value="${esc(x.addr)}" placeholder="대구 중구 공평동"></label>
      ${money("deposit", "보증금(단위 원)", x.deposit, "예: 30000000 (매매는 매매가)")}
      ${money("rent", "월세(단위 원)", x.rent, "예: 1500000")}
      ${money("premium", "권리금(단위 원)", x.premium, "예: 50000000 (0 = 무권리)")}
      <label>전용면적(평)<input name="size" type="number" step="0.1" min="0" value="${esc(x.size)}"></label>
      <label>해당 층<input name="floor" value="${esc(x.floor)}" placeholder="1층"></label>
      <label>총 층수<input name="total" value="${esc(x.total)}" placeholder="5층"></label>
      <label>관리비<input name="maint" value="${esc(x.maint)}"></label>
      <label>주차<input name="parking" value="${esc(x.parking)}"></label>
      <label class="full">물건상세<textarea name="detail" rows="10" class="detail-input" placeholder="위치·유동 인구, 시설 상태, 넘겨받는 집기, 영업 조건, 입주 가능일 등을 자유롭게 길게 적어 주세요.">${esc(x.detail)}</textarea></label>
      <div class="full photo-field"><label>사진 (여러 장을 한 번에 골라 올릴 수 있어요 · 휴대폰 사진 그대로 올려도 자동으로 줄여요)<input name="file" type="file" accept="image/*" multiple></label>
        <p class="muted tiny" id="photoInfo"></p><div class="photo-list" id="photoList"></div></div>
      <label class="agree full"><input type="checkbox" name="isNew" ${x.isNew ? "checked" : ""}> NEW 표시</label>
      </div>
      <div style="display:flex;gap:8px"><button class="btn-main">${editing ? "수정 저장" : "등록하기"}</button>${editing ? `<button type="button" class="btn-ghost" data-cancel>취소</button>` : ""}</div></form>`;
  } else if (adminTab === "inq") {
    body = inq.length ? inq.map((q, i) => `<div class="inq"><b>${esc(q.kind)}</b> · <span class="muted">${esc(q.at)}</span><br>
      ${Object.entries(q).filter(([k]) => !["kind", "at"].includes(k)).map(([k, v]) => `${esc({ type: "업종", region: "지역", deposit: "보증금", rent: "월세", phone: "연락처", memo: "내용", addr: "주소", deal: "거래", size: "면적", price: "조건", name: "이름" }[k] || k)}: ${esc(v)}`).join(" · ")}
      <div style="margin-top:6px"><a class="btn-ghost sm" href="tel:${esc(q.phone)}">전화</a> <button class="btn-danger" data-delinq="${i}">처리 완료(삭제)</button></div></div>`).join("")
      : `<p class="muted">아직 들어온 문의가 없어요.</p>`;
    body += `<p class="warn">이 문의함은 지금 이 브라우저에 저장된 것만 보여요. 손님 휴대폰에서 남긴 문의를 받으려면 문의 접수 서비스 연결이 필요합니다.</p>`;
  } else {
    body = `<form class="form" id="setForm"><label>중개사무소 등록번호<input name="regNo" value="${esc(cfg.regNo)}" placeholder="예: 27110-2020-00000"></label>
      <button class="btn-main">저장</button></form>
      <div style="margin-top:18px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn-ghost sm" data-clearsample>예시 매물 모두 내리기</button>
      <button class="btn-ghost sm" data-reset>매물 모두 비우기</button><button class="btn-ghost sm" data-logout>로그아웃</button></div>`;
  }
  $("#adminBody").innerHTML = `<h3>관리자 모드</h3><p class="muted tiny">변경 내용은 이 브라우저에 바로 저장됩니다.</p>${tabs}${body}`;
  openModal("#admin");
  const f = $("#itemForm");
  if (f) {
    renderPhotos();
    /* 금액: 숫자만 받아 3자리 쉼표 + 바로 아래에 한국식 표기 미리보기 */
    f.querySelectorAll("[data-money]").forEach(inp => inp.addEventListener("input", () => {
      const v = digits(inp.value);
      inp.value = v ? v.toLocaleString("ko-KR") : "";
      f.querySelector(`[data-amt="${inp.name}"]`).textContent = v ? won(v) : "";
    }));
    f.file.addEventListener("change", async () => {
      const files = [...f.file.files].filter(fl => fl.type.startsWith("image/"));
      if (!files.length) return;
      const room = MAX_PHOTOS - draftImgs.length;
      if (room <= 0) { toast(`사진은 매물당 ${MAX_PHOTOS}장까지 올릴 수 있어요`); f.file.value = ""; return; }
      $("#photoInfo").textContent = `사진 ${Math.min(room, files.length)}장 줄이는 중…`;
      let bad = 0;
      for (const fl of files.slice(0, room)) { const s = await shrink(fl); if (s) draftImgs.push(s); else bad++; }
      if (bad) toast(`${bad}장은 열 수 없는 형식이라 빠졌어요 (JPG·PNG로 올려 주세요)`);
      if (files.length > room) toast(`사진은 매물당 ${MAX_PHOTOS}장까지라 ${files.length - room}장은 빠졌어요`);
      f.file.value = ""; renderPhotos();
    });
    f.onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f).entries());
      const old = editing ? items.find(i => i.id === editing) : null;
      const rec = { ...(old || {}), title: d.title, region: d.region, type: d.type, deal: d.deal, addr: d.addr,
        deposit: digits(d.deposit), rent: digits(d.rent), premium: digits(d.premium), unit: "won",
        size: +d.size || 0, floor: d.floor, total: d.total, maint: d.maint, parking: d.parking, detail: d.detail.trim(),
        isNew: !!d.isNew, imgs: [...draftImgs], sample: false };
      delete rec.img; delete rec.say;
      const backup = old ? { ...old } : null;
      if (old) Object.assign(old, rec); else items.unshift({ ...rec, id: Date.now(), status: "ok" });
      if (save(K.items, items)) { toast(old ? "수정했어요" : "새 매물을 등록했어요"); editing = null; draftFor = null; adminTab = "list"; renderGrid(); openAdmin(); }
      else if (old) { Object.keys(old).forEach(k => delete old[k]); Object.assign(old, backup); }   /* 저장 공간 부족이면 되돌림 */
      else items.shift();
    };
  }
  const sf = $("#setForm");
  if (sf) sf.onsubmit = e => { e.preventDefault(); cfg.regNo = sf.regNo.value.trim(); save(K.cfg, cfg); applyCfg(); toast("저장했어요"); };
}
/* 등록 화면의 사진 목록: 첫 장이 대표 사진, 순서 바꾸기·빼기 */
function renderPhotos() {
  const box = $("#photoList"); if (!box) return;
  $("#photoInfo").textContent = draftImgs.length ? `사진 ${draftImgs.length}장 · 첫 번째 사진이 목록에 보이는 대표 사진이에요` : "아직 올린 사진이 없어요";
  box.innerHTML = draftImgs.map((s, i) => `<figure class="${i ? "" : "main"}"><img src="${s}" alt="사진 ${i + 1}">
    <figcaption>${i ? `<button type="button" data-pmain="${i}">대표로</button>` : `<span>대표</span>`}<button type="button" data-prm="${i}" aria-label="사진 ${i + 1} 빼기">빼기</button></figcaption></figure>`).join("");
}
$("#adminBody").addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.prm !== undefined) { draftImgs.splice(+d.prm, 1); return renderPhotos(); }
  if (d.pmain !== undefined) { draftImgs.unshift(...draftImgs.splice(+d.pmain, 1)); return renderPhotos(); }
  if (d.at) { adminTab = d.at; if (d.at !== "form") { editing = null; draftFor = null; } return openAdmin(); }
  if (d.edit) { editing = +d.edit; draftFor = null; adminTab = "form"; return openAdmin(); }
  if (d.done) { const x = items.find(i => i.id === +d.done); x.status = x.status === "done" ? "ok" : "done"; save(K.items, items); renderGrid(); toast(x.status === "done" ? "계약완료로 바꿨어요" : "다시 진행 중으로 바꿨어요"); return openAdmin(); }
  if (d.del && confirm("이 매물을 삭제할까요?")) { items = items.filter(i => i.id !== +d.del); save(K.items, items); renderGrid(); return openAdmin(); }
  if (d.delinq !== undefined) { const q = load(K.inq, []); q.splice(+d.delinq, 1); save(K.inq, q); return openAdmin(); }
  if ("cancel" in d) { editing = null; draftFor = null; adminTab = "list"; return openAdmin(); }
  if ("clearsample" in d && confirm("예시 매물을 모두 내릴까요?")) { items = items.filter(i => !i.sample); save(K.items, items); renderGrid(); return openAdmin(); }
  if ("reset" in d && confirm("등록한 매물을 모두 비울까요? (문의함은 그대로)")) { localStorage.removeItem(K.items); items = []; renderGrid(); return openAdmin(); }
  if ("logout" in d) { sessionStorage.removeItem("woori_admin"); closeModal($("#admin")); toast("로그아웃했어요"); }
});
function shrink(file) {
  /* 긴 변 1000px JPEG로 줄임. 읽을 수 없는 형식(일부 HEIC 등)은 건너뜀 */
  return new Promise(res => {
    const r = new FileReader();
    r.onerror = () => res(null);
    r.onload = () => { const im = new Image(); im.onerror = () => res(null); im.onload = () => {
      const k = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .76)); };
      im.src = r.result; };
    r.readAsDataURL(file);
  });
}
function applyCfg() { $("#regNo").textContent = cfg.regNo || "27110-2016-00045"; }

/* ---------- 메뉴·등장 효과 ---------- */
$("#burger").onclick = () => { $("#menu").classList.toggle("open"); $("#top").classList.toggle("menu-open", $("#menu").classList.contains("open")); };
document.querySelectorAll(".menu a").forEach(a => a.addEventListener("click", () => { $("#menu").classList.remove("open"); $("#top").classList.remove("menu-open"); }));
const nav = $("#top"), bar = $("#progress");
const onScroll = () => { nav.classList.toggle("solid", scrollY > 40); const m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`; };
addEventListener("scroll", onScroll, { passive: true }); onScroll();
function observe() {}

renderFilters(); renderGrid(); applyCfg(); observe();
})();
