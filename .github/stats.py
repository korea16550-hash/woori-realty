"""방문자 수를 GoatCounter에서 읽어 stats.json 으로 만든다. 이름, 연락처 같은 개인정보는 없다."""
import json, os, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

BASE = os.environ.get("GOAT_BASE") or f"https://{os.environ['GOAT_CODE']}.goatcounter.com"
KST = timezone(timedelta(hours=9))


def get(path, start, end, **more):
    # GoatCounter는 끝 시각의 한 시간까지 포함해서 센다
    f = lambda t: t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:00:00Z")
    q = urllib.parse.urlencode({"start": f(start), "end": f(end - timedelta(hours=1)), **more})
    r = urllib.request.Request(f"{BASE}/api/v0/stats/{path}?{q}", headers={
        "Authorization": "Bearer " + os.environ["GOAT_TOKEN"], "Content-Type": "application/json", "User-Agent": "woori-realty-stats"})
    with urllib.request.urlopen(r, timeout=30) as x:
        return json.load(x)


def visitors(start, end):
    t = get("total", start, end)
    return max(0, t["total"] - t["total_events"])  # 매물 열기, 전화 누르기는 빼고 사람 수만


now = datetime.now(KST)
day = now.replace(hour=0, minute=0, second=0, microsecond=0)
one = timedelta(days=1)
week = day - 6 * one, day + one
hits = get("hits", *week, limit=100)["hits"] or []
out = {
    "date": day.strftime("%Y-%m-%d"),
    "time": now.strftime("%H:%M"),
    "today": visitors(day, day + one),
    "yesterday": visitors(day - one, day),
    "week": visitors(*week),
    "phone": sum(h["count"] for h in hits if h["path"] == "phone"),
    "top": [{"title": h["title"], "count": h["count"]} for h in sorted(hits, key=lambda h: -h["count"]) if h["path"].startswith("item-")][:3],
}
with open("stats.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False)
print(out["date"], out["time"], "정리함")
