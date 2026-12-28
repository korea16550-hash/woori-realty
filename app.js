/* 우리공인중개사사무소 — 매물·매거진 (매물은 listings.json, 등록·수정은 manage.html) */
(() => {
/* 2026-12-07 현장 최종 확정안: 권역 4가지 · 업종 5가지 */
const REGIONS = ["전체", "동성로, 반월당, 교동", "대구전지역", "서울,경기", "부산 및 전국"];
const TYPES = ["카페·디저트", "음식점·주점", "뷰티·패션·판매업", "병원·학원", "업종무관", "빌딩·토지"];
/* 예전 이름으로 저장된 매물을 새 이름으로 옮김 */
const REGION_MAP = { "동성로·공평동": "동성로, 반월당, 교동", "반월당·교동": "동성로, 반월당, 교동", "대구 전역": "대구전지역", "서울·수도권": "서울,경기", "부산·전국": "부산 및 전국" };
const TYPE_MAP = { "뷰티·패션": "뷰티·패션·판매업", "병의원·학원": "병원·학원" };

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
    body: `<ol><li><b>전화 상담</b> — 업종, 지역, 예산만 알려 주세요.</li><li><b>매물 추리기</b> — 조건에 맞는 자리를 미리 골라 둡니다.</li><li><b>함께 현장 보기</b> — 유동 인구 시간대에 맞춰 같이 둘러봅니다.</li><li><b>서류 확인·계약</b> — 등기부·건축물대장·특약을 함께 읽고 계약합니다.</li></ol>` },
];

/* ---------- 매물 ---------- */
let items = []; /* 공개 매물은 listings.json 에서 읽는다 */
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
const cover = x => (x.imgs && x.imgs[0]) || "";
const ICON = {
  prev: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
  next: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
  photo: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="1"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>`,
};
const priceLine = x => x.deal === "매매" ? `매매 ${won(x.deposit)}` : `보증 ${won(x.deposit)} / 월 ${won(x.rent)}`;
const premLine = x => x.deal === "매매" ? "" : (Number(x.premium) ? `권리 ${won(x.premium)}` : "무권리");
/* 면적은 ㎡로만 보여 준다. 예전 '평' 값(areaUnit 없음)은 곱해서 바꾸지 않고 숨긴다 */
const isLand = x => x.areaKind === "대지면적";
const m2 = v => Number(v).toLocaleString("ko-KR", { maximumFractionDigits: 2 }) + "㎡";
const areaText = x => x.areaUnit === "m2" && Number(x.size) > 0 ? (x.areaApprox ? "약 " : "") + m2(x.size) : "";
const areaShort = x => { const a = areaText(x); return a && ({ "연면적": "연면적 ", "대지면적": "대지 ", "전용면적": "전용 " }[x.areaKind] || "") + a; };
const str = v => String(v ?? "").trim();
const floorText = x => { const f = str(x.floor); return isLand(x) ? "" : f === "전층" ? "전체" : /^\d+$/.test(f) ? f + "층" : f; };
const totalText = x => { const f = str(x.total); return isLand(x) || !f ? "" : "총 " + (/^\d+$/.test(f) ? f + "층" : f.replace(/^총\s*/, "")); };
const count = (v, u) => { const s = str(v); return /^\d+$/.test(s) ? s + u : s; };
const maintText = v => { const s = str(v).replace(/,/g, ""); return s === "0" ? "" : /^\d{5,}$/.test(s) ? "월 " + won(s) : str(v); };
const OFFICE = [["상호", "우리공인중개사사무소"], ["대표", "김광호"], ["소재지", "대구광역시 중구 공평동 57-8, 2층"], ["전화", "053-428-4989"], ["등록번호", "27110-2016-00045"]];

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
        <p class="line">${[x.deal, x.region, floorText(x), areaShort(x)].filter(Boolean).map(esc).join(" · ")}</p>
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
  /* 비어 있는 칸은 숨긴다. 토지는 층·방향·사용승인일·입주가능일·화장실을 보이지 않는다 */
  const land = isLand(x), area = areaText(x);
  const rows = [
    ["거래 형태", x.deal],
    ["금액", [priceLine(x), premLine(x)].filter(Boolean).join(" · ")],
    ["소재지", str(x.addr) && `${str(x.addr)} (상세 주소는 상담 시 안내)`],
    [x.areaKind || "면적", area && area + (str(x.areaNote) ? ` (${str(x.areaNote)})` : "")],
    ["대지면적", !land && Number(x.landSize) > 0 ? m2(x.landSize) : ""],
    ["해당층/총층", [floorText(x), totalText(x)].filter(Boolean).join(" / ")],
    ["건축물 용도", str(x.use)],
    ["방향", !land && str(x.direction) ? `${str(x.direction)} (주된 출입구 기준)` : ""],
    ["사용승인일", land ? "" : str(x.approved)],
    ["입주가능일", land ? "" : str(x.moveIn)],
    ["화장실", land ? "" : count(x.toilets, "개")],
    ["관리비", maintText(x.maint)],
    ["주차", count(x.parking, "대")],
  ];
  $("#detailBody").innerHTML = `<div class="dt">${gal}
    <div><span class="meta">${esc(x.region)} · ${esc(x.type)}</span><h3>${esc(x.title)}</h3>
    ${x.status === "done" ? `<p class="badge done" style="position:static;display:inline-block">계약완료된 매물입니다</p>` : ""}
    <table>
      ${rows.filter(r => r[1]).map(r => `<tr><th>${r[0]}</th><td>${esc(r[1])}</td></tr>`).join("")}
    </table>
    ${x.detail ? `<div class="detail-text"><b>물건상세</b><p>${esc(x.detail)}</p></div>` : ""}
    ${x.sample ? `<p class="muted tiny" style="margin-top:8px">※ 홈페이지 예시 매물입니다.</p>` : ""}
    <div class="cta"><a class="btn-main" href="tel:0534284989">전화 문의</a></div>
    <dl class="office">${OFFICE.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div></div>`;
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

/* ---------- 매거진 ---------- */
$("#mag").innerHTML = POSTS.map((p, i) => `<article class="post ${p.cls}" data-i="${i}"><span class="k">${p.k}</span><h4>${p.t}</h4><p>${p.p}</p><span class="more" aria-hidden="true">→</span></article>`).join("");

/* ---------- 메뉴·등장 효과 ---------- */
$("#burger").onclick = () => { $("#menu").classList.toggle("open"); $("#top").classList.toggle("menu-open", $("#menu").classList.contains("open")); };
document.querySelectorAll(".menu a").forEach(a => a.addEventListener("click", () => { $("#menu").classList.remove("open"); $("#top").classList.remove("menu-open"); }));
const nav = $("#top"), bar = $("#progress");
const onScroll = () => { nav.classList.toggle("solid", scrollY > 40); const m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`; };
addEventListener("scroll", onScroll, { passive: true }); onScroll();
function observe() {}

renderFilters(); renderGrid(); observe();

/* 모든 손님에게 같은 매물 보여 주기 */
fetch("listings.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : []).then(list => {
  items = (Array.isArray(list) ? list : []).filter(x => !x.sample);
  migrate(items);
  if (!items.length) return;
  $("#listings").hidden = false; $("#navListings").hidden = false;
  document.querySelectorAll("a.area").forEach(a => a.setAttribute("href", "#listings"));
  const b = $(".hero-act .btn-line"); if (b) { b.setAttribute("href", "#listings"); b.firstChild.textContent = "매물 보러가기"; }
  renderGrid();
}).catch(() => {});

/* 관리자 단추: 홈페이지 위에 관리 창을 띄운다. 닫으면 고친 매물이 이 화면에 바로 보인다 */
const mng = $("#mng"), mngF = $("#mngF");
$("#manageLink").onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); mngF.src = "manage.html"; mng.hidden = false; document.body.style.overflow = "hidden";
};
const closeMng = () => {
  const w = mngF.contentWindow;
  try { if (w.canLeave && !w.canLeave()) return; const next = w.savedItems && w.savedItems(); if (next) { items = next; migrate(items); renderGrid(); } } catch { }
  mng.hidden = true; mngF.src = "about:blank"; document.body.style.overflow = "";
};
$("#mngX").onclick = closeMng;
addEventListener("keydown", e => { if (e.key === "Escape" && !mng.hidden) closeMng(); });
})();
