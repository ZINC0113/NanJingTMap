const http = require("http");

function post(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const url = new URL(path, "http://localhost:8080");
    const opts = {
      hostname: url.hostname, port: url.port, path: url.pathname,
      method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) },
    };
    if (token) opts.headers["Authorization"] = "Bearer " + token;
    const req = http.request(opts, (res) => {
      let buf = "";
      res.on("data", (c) => (buf += c));
      res.on("end", () => resolve(JSON.parse(buf)));
    });
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

function get(path) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, "http://localhost:8080");
    http.get({ hostname: url.hostname, port: url.port, path: url.pathname + url.search }, (res) => {
      let buf = "";
      res.on("data", (c) => (buf += c));
      res.on("end", () => resolve(JSON.parse(buf)));
    }).on("error", reject);
  });
}

async function main() {
  // 1. Login
  const login = await post("/api/auth/login", { email: "admin@nanjing.com", password: "admin123" });
  const token = login.data.token;
  console.log("Login OK, token:", token.slice(0, 30) + "...");

  // 2. Import attractions
  const attKw = ["公园", "博物馆", "寺庙", "纪念馆", "广场", "故居", "遗址", "陵园"];
  for (const kw of attKw) {
    try {
      const r = await post("/api/admin/import-poi", { keyword: kw, type: "attraction" }, token);
      console.log(`  景点 - ${kw}: imported=${r.data.imported}`);
    } catch(e) { console.log(`  景点 - ${kw}: ERROR ${e.message}`); }
    await new Promise((r) => setTimeout(r, 600));
  }

  // 3. Import restaurants
  const resKw = ["小吃", "面馆", "火锅", "烧烤", "老字号", "咖啡", "面"];
  for (const kw of resKw) {
    try {
      const r = await post("/api/admin/import-poi", { keyword: kw, type: "restaurant" }, token);
      console.log(`  餐厅 - ${kw}: imported=${r.data.imported}`);
    } catch(e) { console.log(`  餐厅 - ${kw}: ERROR ${e.message}`); }
    await new Promise((r) => setTimeout(r, 600));
  }

  // 4. Summary
  const att = await get("/api/attractions");
  const res = await get("/api/restaurants");
  console.log(`\n总计: 景点=${att.data.length}, 餐厅=${res.data.length}`);
}

main().catch((e) => console.error("FATAL:", e));
