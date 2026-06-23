import urllib.request, json, sys, time

BASE = "http://localhost:8080/api"

# 1. Login
login = json.dumps({"email": "admin@nanjing.com", "password": "admin123"}).encode("utf-8")
req = urllib.request.Request(f"{BASE}/auth/login", data=login,
    headers={"Content-Type": "application/json"})
resp = json.loads(urllib.request.urlopen(req).read())
token = resp["data"]["token"]
print(f"Login OK, token: {token[:30]}...")

# 2. Import attractions
keywords = ["公园", "博物馆", "寺庙", "纪念馆", "广场", "故居", "遗址"]
for kw in keywords:
    body = json.dumps({"keyword": kw, "type": "attraction"}).encode("utf-8")
    req = urllib.request.Request(f"{BASE}/admin/import-poi", data=body,
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
    try:
        resp = json.loads(urllib.request.urlopen(req, timeout=90).read())
        d = resp.get("data", {})
        print(f"  景点 - {kw}: imported={d.get('imported', '?')}")
    except Exception as e:
        print(f"  景点 - {kw}: ERROR {e}")
    time.sleep(0.6)

# 3. Import restaurants
for kw in ["小吃", "面馆", "火锅", "烧烤", "老字号", "咖啡"]:
    body = json.dumps({"keyword": kw, "type": "restaurant"}).encode("utf-8")
    req = urllib.request.Request(f"{BASE}/admin/import-poi", data=body,
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
    try:
        resp = json.loads(urllib.request.urlopen(req, timeout=90).read())
        d = resp.get("data", {})
        print(f"  餐厅 - {kw}: imported={d.get('imported', '?')}")
    except Exception as e:
        print(f"  餐厅 - {kw}: ERROR {e}")
    time.sleep(0.6)

# 4. Summary
req2 = urllib.request.Request(f"{BASE}/attractions")
total_att = len(json.loads(urllib.request.urlopen(req2).read())["data"])
req3 = urllib.request.Request(f"{BASE}/restaurants")
total_res = len(json.loads(urllib.request.urlopen(req3).read())["data"])
print(f"\n总计: 景点={total_att}, 餐厅={total_res}")
