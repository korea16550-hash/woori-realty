"""방문자 수를 GoatCounter에서 읽어 stats.json 으로 만든다. 이름, 연락처 같은 개인정보는 없다."""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

BASE = os.environ.get("GOAT_BASE") or f"https://{os.environ['GOAT_CODE']}.goatcounter.com"
KST = timezone(timedelta(hours=9))


def call(path, **q):
    """(상태 번호, 내용)을 돌려준다. 안 되면 GoatCounter가 보낸 설명 글만 기록에 남긴다. 토큰은 남기지 않는다."""
    url = f"{BASE}/api/v0/{path}" + ("?" + urllib.parse.urlencode(q) if q else "")
    r = urllib.request.Request(url, headers={
        "Authorization": "Bearer " + os.environ["GOAT_TOKEN"].strip(), "Content-Type": "application/json", "User-Agent": "woori-realty-stats"})
    for n in range(3):
        time.sleep(0.5 if n == 0 else 5 * n)  # 1초에 4번까지만 부를 수 있다
        try:
            with urllib.request.urlopen(r, timeout=30) as x:
                return x.status, json.load(x)
        except urllib.error.HTTPError as e:
            code, text = e.code, e.read(300).decode("utf-8", "replace").replace("\n", " ")
        except (urllib.error.URLError, TimeoutError) as e:
            code, text = 0, str(e)
        print(f"안 됨: {path} {sorted(q)} -> {code} {text}")
        if code in (400, 401, 403):
            break
    return code, None


def get(path, start, end, **more):
    # GoatCounter는 끝 시각의 한 시간까지 포함해서 센다
    f = lambda t: t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:00:00Z")
    return call("stats/" + path, start=f(start), end=f(end - timedelta(hours=1)), **more)[1]


def visitors(start, end):
    t = get("total", start, end)
    if t is None:  # 0명으로 꾸며 쓰지 않고 멈춘다. 까닭을 찾을 실마리만 남긴다
        for p in ("me", "paths", "stats/total", "stats/hits"):
            print("살펴보기:", p, "->", call(p)[0])
        sys.exit("방문자 수를 읽지 못해 멈춤")
    return max(0, t["total"] - t["total_events"])  # 매물 열기, 전화 누르기는 빼고 사람 수만


now = datetime.now(KST)
day = now.replace(hour=0, minute=0, second=0, microsecond=0)
one = timedelta(days=1)
week = day - 6 * one, day + one
people = [visitors(day, day + one), visitors(day - one, day), visitors(*week)]
hits = get("hits", *week, limit=100)  # 매물별 숫자는 못 읽어도 방문자 수는 보여 준다
if hits is None:
    print("매물별 숫자는 이번에 빼고 저장함")
hits = (hits or {}).get("hits") or []
out = {
    "date": day.strftime("%Y-%m-%d"),
    "time": now.strftime("%H:%M"),
    "today": people[0],
    "yesterday": people[1],
    "week": people[2],
    "phone": sum(h["count"] for h in hits if h["path"] == "phone"),
    "top": [{"title": h["title"], "count": h["count"]} for h in sorted(hits, key=lambda h: -h["count"]) if h["path"].startswith("item-")][:3],
}
with open("stats.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False)
print(out["date"], out["time"], "정리함")
