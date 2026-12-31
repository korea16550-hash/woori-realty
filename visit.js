/* 방문 통계 (네이버 애널리틱스). 이름, 전화번호 같은 개인정보는 보내지 않는다 */
(() => {
  const ID = "3a948c863ae8b8";
  const KEY = "woori_staff";
  const staff = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
  /* 관리자 단추를 누른 기기는 사무실 기기로 보고 그때부터 세지 않는다 */
  const ml = document.getElementById("manageLink");
  if (ml) ml.addEventListener("click", () => { try { localStorage.setItem(KEY, "1"); } catch { } });
  if (staff() || !/^[A-Za-z0-9_]+$/.test(ID)) return;

  const send = tag => {
    if (!window.wcs || !window.wcs_do || staff()) return;
    const back = location.href;
    try {
      if (tag) history.replaceState(history.state, "", location.pathname + "?" + tag);
      window.wcs_do();
    } catch { }
    if (tag) try { history.replaceState(history.state, "", back); } catch { }
  };

  window.wcs_add = window.wcs_add || {};
  window.wcs_add.wa = ID;
  const s = document.createElement("script");
  s.src = "https://wcs.pstatic.net/wcslog.js"; s.async = true;
  s.onload = () => { try { window.wcs.inflow(); } catch { } send(); };
  document.head.appendChild(s);

  /* 전화 단추 */
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest('a[href^="tel:"]')) send("phone=" + encodeURIComponent("전화누름"));
  }, true);

  /* 매물 상세를 열 때 */
  const box = document.getElementById("detail");
  if (box) new MutationObserver(() => {
    if (box.hidden) return;
    const t = box.querySelector("#detailBody table") && box.querySelector("#detailBody h3");
    if (t) send("item=" + encodeURIComponent(t.textContent.trim().slice(0, 40)));
  }).observe(box, { attributes: true, attributeFilter: ["hidden"] });
})();
