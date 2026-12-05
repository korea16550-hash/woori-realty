/* 우리공인중개사사무소 — 매물·매거진·상담·관리자 (localStorage 저장) */
(() => {
const REGIONS = ["전체", "동성로·공평동", "반월당·교동", "대구 전역", "서울·수도권", "부산·전국"];
const TYPES = ["카페·디저트", "음식점·주점", "뷰티·패션", "병의원·학원", "빌딩·토지"];
const PW = "4989";
const SAMPLE = [
  { id: 1, title: "동성로 로데오거리 1층 무권리 상가", region: "동성로·공평동", type: "뷰티·패션", deal: "임대", deposit: 5000, rent: 330, premium: 0, size: 18, floor: "1층", total: "4층", addr: "대구 중구 동성로2가", maint: "15만 원", parking: "불가(인근 공영)", img: "img/l1.jpg", say: "유동 인구 많은 골목 초입, 무권리라 초기 비용이 가벼워요.", isNew: true },
  { id: 2, title: "공평네거리 감성 카페 통임대", region: "동성로·공평동", type: "카페·디저트", deal: "임대", deposit: 4000, rent: 280, premium: 3000, size: 26, floor: "1~2층", total: "2층", addr: "대구 중구 공평동", maint: "별도", parking: "1대", img: "img/l2.jpg", say: "통창 채광이 좋아 사진 찍히는 카페 자리로 딱입니다.", isNew: true },
  { id: 3, title: "반월당역세권 메디컬 빌딩 4층", region: "반월당·교동", type: "병의원·학원", deal: "임대", deposit: 8000, rent: 450, premium: 0, size: 52, floor: "4층", total: "8층", addr: "대구 중구 남산동", maint: "평당 1만 원", parking: "건물 내 기계식", img: "img/l3.jpg", say: "엘리베이터 2대, 병의원 동선 설계가 쉬운 반듯한 구조.", isNew: false },
  { id: 4, title: "교동 골목 레트로 주점 양도", region: "반월당·교동", type: "음식점·주점", deal: "양도", deposit: 2000, rent: 160, premium: 2500, size: 22, floor: "1층", total: "3층", addr: "대구 중구 교동", maint: "8만 원", parking: "불가", img: "img/l4.jpg", say: "주방·덕트 시설 그대로, 바로 영업 가능한 상태예요.", isNew: false },
  { id: 5, title: "수성구 학원가 2층 교습소 자리", region: "대구 전역", type: "병의원·학원", deal: "임대", deposit: 3000, rent: 190, premium: 0, size: 30, floor: "2층", total: "5층", addr: "대구 수성구 범어동", maint: "12만 원", parking: "2대", img: "img/l5.jpg", say: "칸막이 없는 빈 공간이라 원하는 대로 꾸미실 수 있어요.", isNew: false },
  { id: 6, title: "서울 성수동 팝업 상가 1층", region: "서울·수도권", type: "뷰티·패션", deal: "임대", deposit: 10000, rent: 600, premium: 0, size: 24, floor: "1층", total: "3층", addr: "서울 성동구 성수동2가", maint: "별도", parking: "불가", img: "img/l6.jpg", say: "브랜드 팝업·쇼룸 문의가 많은 거리, 단기 협의 가능.", isNew: true },
  { id: 7, title: "부산 서면 핵심 코너 상가", region: "부산·전국", type: "음식점·주점", deal: "임대", deposit: 7000, rent: 420, premium: 5000, size: 35, floor: "1층", total: "5층", addr: "부산 부산진구 부전동", maint: "20만 원", parking: "불가", img: "img/l7.jpg", say: "두 방향에서 보이는 코너 자리, 간판 효과가 확실합니다.", isNew: false },
  { id: 8, title: "동성로 중앙 미용실 시설 양도", region: "동성로·공평동", type: "뷰티·패션", deal: "양도", deposit: 3000, rent: 220, premium: 1800, size: 20, floor: "2층", total: "4층", addr: "대구 중구 삼덕동1가", maint: "10만 원", parking: "불가", img: "img/l8.jpg", say: "샴푸대·조명 시설 포함, 인테리어 비용을 크게 줄여요.", isNew: false },
];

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
let items = load(K.items, null) || SAMPLE.map(x => ({ ...x, status: "ok", sample: true }));
let cfg = load(K.cfg, { regNo: "" });
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const won = m => { m = Number(m) || 0; if (!m) return "0"; const e = Math.floor(m / 10000), r = m % 10000; return (e ? e + "억" : "") + (r ? (e ? " " : "") + r.toLocaleString() + "만" : ""); };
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
      <div class="ph ${x.img ? "" : "none"}">${x.img ? `<img src="${esc(x.img)}" alt="${esc(x.title)}" loading="lazy">` : `<span>사진 준비 중</span>`}
        <span class="badge ${x.status === "done" ? "done" : ""}">${x.status === "done" ? "계약완료" : esc(x.deal)}</span>${x.sample ? `<span class="tag-sample">예시</span>` : ""}</div>
      <div class="bd"><h3>${esc(x.title)}</h3>
        <p class="line">${esc(x.deal)} · ${esc(x.region)} · ${esc(x.floor)} · ${esc(x.size)}평</p>
        <p class="pr">${priceLine(x)}${premLine(x) ? ` / ${premLine(x)}` : ""}</p></div>
    </article>`).join("");
  const none = items.length === 0;
  $("#empty").hidden = list.length > 0;
  $("#emptyMsg").textContent = none ? "공개 중인 매물은 전화로 먼저 안내해 드립니다. 업종과 지역만 말씀해 주세요." : "조건에 맞는 매물이 아직 없습니다. 전화 주시면 먼저 연락드립니다.";
  $("#regionTabs").hidden = $("#typeChips").hidden = none;
  $("#sampleNote").hidden = !items.some(x => x.sample);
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
  $("#detailBody").innerHTML = `<div class="dt">${x.img ? `<img src="${esc(x.img)}" alt="${esc(x.title)}">` : `<div class="ph none"><span>사진 준비 중</span></div>`}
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
    <p class="say"><b>담당자 한줄평</b> ${esc(x.say)}</p>
    ${x.sample ? `<p class="muted tiny" style="margin-top:8px">※ 홈페이지 예시 매물입니다.</p>` : ""}
    <div class="cta"><a class="btn-main" href="tel:0534284989">전화 문의</a><button class="btn-ghost" id="askThis">이 매물 문의 남기기</button></div></div></div>`;
  $("#askThis").onclick = () => { closeModal($("#detail")); openModal("#quick"); $("#quickForm").memo.value = `[${x.id}번] ${x.title} 문의`; };
  openModal("#detail");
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
    body = `<div class="adm-list">${items.map(x => `<div class="adm-row"><img src="${esc(x.img || "")}" alt="">
      <div><b>${esc(x.title)}</b>${x.sample ? ` <span class="muted tiny">(예시)</span>` : ""}<br><span class="muted tiny">${esc(x.region)} · ${priceLine(x)} · ${x.status === "done" ? "계약완료" : "진행 중"}</span></div>
      <div class="acts"><button class="btn-ghost sm" data-edit="${x.id}">수정</button>
      <button class="btn-ghost sm" data-done="${x.id}">${x.status === "done" ? "진행 중으로" : "계약완료"}</button>
      <button class="btn-danger" data-del="${x.id}">삭제</button></div></div>`).join("") || `<p class="muted">등록된 매물이 없어요.</p>`}</div>
      <button class="btn-main" data-at="form">+ 새 매물 등록</button>`;
  } else if (adminTab === "form") {
    const x = editing ? items.find(i => i.id === editing) : { region: "동성로·공평동", type: TYPES[0], deal: "임대" };
    const opt = (arr, v) => arr.map(a => `<option ${a === v ? "selected" : ""}>${a}</option>`).join("");
    body = `<form class="form" id="itemForm"><div class="adm-grid">
      <label class="full">매물 제목<input name="title" required value="${esc(x.title)}" placeholder="예: 동성로 1층 무권리 상가"></label>
      <label>권역<select name="region">${opt(REGIONS.slice(1), x.region)}</select></label>
      <label>업종<select name="type">${opt(TYPES, x.type)}</select></label>
      <label>거래 형태<select name="deal">${opt(["임대", "양도", "매매"], x.deal)}</select></label>
      <label>소재지(동까지)<input name="addr" value="${esc(x.addr)}" placeholder="대구 중구 공평동"></label>
      <label>보증금·매매가(만 원)<input name="deposit" type="number" min="0" value="${esc(x.deposit)}"></label>
      <label>월세(만 원)<input name="rent" type="number" min="0" value="${esc(x.rent)}"></label>
      <label>권리금(만 원, 0=무권리)<input name="premium" type="number" min="0" value="${esc(x.premium)}"></label>
      <label>전용면적(평)<input name="size" type="number" step="0.1" min="0" value="${esc(x.size)}"></label>
      <label>해당 층<input name="floor" value="${esc(x.floor)}" placeholder="1층"></label>
      <label>총 층수<input name="total" value="${esc(x.total)}" placeholder="5층"></label>
      <label>관리비<input name="maint" value="${esc(x.maint)}"></label>
      <label>주차<input name="parking" value="${esc(x.parking)}"></label>
      <label class="full">담당자 한줄평<input name="say" value="${esc(x.say)}" maxlength="60"></label>
      <label class="full">사진 (휴대폰 사진 그대로 올려도 자동으로 줄여요)<input name="file" type="file" accept="image/*"></label>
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
      <button class="btn-ghost sm" data-reset>처음 상태로 되돌리기</button><button class="btn-ghost sm" data-logout>로그아웃</button></div>`;
  }
  $("#adminBody").innerHTML = `<h3>관리자 모드</h3><p class="muted tiny">변경 내용은 이 브라우저에 바로 저장됩니다.</p>${tabs}${body}`;
  openModal("#admin");
  const f = $("#itemForm");
  if (f) f.onsubmit = async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries());
    const file = f.file.files[0];
    const old = editing ? items.find(i => i.id === editing) : null;
    const img = file ? await shrink(file) : (old?.img || "");
    const rec = { ...(old || {}), title: d.title, region: d.region, type: d.type, deal: d.deal, addr: d.addr, deposit: +d.deposit || 0, rent: +d.rent || 0,
      premium: +d.premium || 0, size: +d.size || 0, floor: d.floor, total: d.total, maint: d.maint, parking: d.parking, say: d.say, isNew: !!d.isNew, img, sample: false };
    if (old) Object.assign(old, rec); else items.unshift({ ...rec, id: Date.now(), status: "ok" });
    if (save(K.items, items)) { toast(old ? "수정했어요" : "새 매물을 등록했어요"); editing = null; adminTab = "list"; renderGrid(); openAdmin(); }
  };
  const sf = $("#setForm");
  if (sf) sf.onsubmit = e => { e.preventDefault(); cfg.regNo = sf.regNo.value.trim(); save(K.cfg, cfg); applyCfg(); toast("저장했어요"); };
}
$("#adminBody").addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.at) { adminTab = d.at; if (d.at !== "form") editing = null; return openAdmin(); }
  if (d.edit) { editing = +d.edit; adminTab = "form"; return openAdmin(); }
  if (d.done) { const x = items.find(i => i.id === +d.done); x.status = x.status === "done" ? "ok" : "done"; save(K.items, items); renderGrid(); toast(x.status === "done" ? "계약완료로 바꿨어요" : "다시 진행 중으로 바꿨어요"); return openAdmin(); }
  if (d.del && confirm("이 매물을 삭제할까요?")) { items = items.filter(i => i.id !== +d.del); save(K.items, items); renderGrid(); return openAdmin(); }
  if (d.delinq !== undefined) { const q = load(K.inq, []); q.splice(+d.delinq, 1); save(K.inq, q); return openAdmin(); }
  if ("cancel" in d) { editing = null; adminTab = "list"; return openAdmin(); }
  if ("clearsample" in d && confirm("예시 매물을 모두 내릴까요?")) { items = items.filter(i => !i.sample); save(K.items, items); renderGrid(); return openAdmin(); }
  if ("reset" in d && confirm("매물을 처음 예시 상태로 되돌릴까요? (문의함은 그대로)")) { localStorage.removeItem(K.items); items = SAMPLE.map(x => ({ ...x, status: "ok", sample: true })); renderGrid(); return openAdmin(); }
  if ("logout" in d) { sessionStorage.removeItem("woori_admin"); closeModal($("#admin")); toast("로그아웃했어요"); }
});
function shrink(file) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const k = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .78)); };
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
