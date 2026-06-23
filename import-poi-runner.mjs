import http from "http";

function post(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const opts = {
      hostname: "localhost",
      port: 8080,
      path,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(data),
      },
    };
    if (token) opts.headers["Authorization"] = "Bearer " + token;
    const req = http.request(opts, (res) => {
      let buf = "";
      res.on("data", (c) => (buf += c));
      res.on("end", () => {
        try { resolve(JSON.parse(buf)); } catch { resolve(buf); }
      });
    });
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(
      { hostname: "localhost", port: 8080, path },
      (res) => {
        let buf = "";
        res.on("data", (c) => (buf += c));
        res.on("end", () => {
          try { resolve(JSON.parse(buf)); } catch { resolve(buf); }
        });
      }
    ).on("error", reject);
  });
}

async function main() {
  // 1. Login
  const login = await post("/api/auth/login", {
    email: "admin@nanjing.com",
    password: "admin123",
  });
  const token = login.data.token;
  console.log("Login OK, token:", token.slice(0, 30) + "...\n");

  // 2. Import attractions
  const attKw = ["公园", "博物馆", "寺庙", "纪念馆", "广场", "故居", "遗址", "陵园"];
  let totalAtt = 0;
  for (const kw of attKw) {
    try {
      const r = await post(
        "/api/admin/import-poi",
        { keyword: kw, type: "attraction" },
        token
      );
      const imported = r.data?.imported ?? 0;
      totalAtt += imported;
      console.log(`  景点 - ${kw}: imported=${imported}`);
    } catch (e) {
      console.log(`  景点 - ${kw}: ERROR ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, 600));
  }

  console.log(`\n景点合计导入: ${totalAtt} 条\n`);

  // 3. Import restaurants
  const resKw = ["小吃", "面馆", "火锅", "烧烤", "老字号", "咖啡", "面"];
  let totalRes = 0;
  for (const kw of resKw) {
    try {
      const r = await post(
        "/api/admin/import-poi",
        { keyword: kw, type: "restaurant" },
        token
      );
      const imported = r.data?.imported ?? 0;
      totalRes += imported;
      console.log(`  餐厅 - ${kw}: imported=${imported}`);
    } catch (e) {
      console.log(`  餐厅 - ${kw}: ERROR ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, 600));
  }

  console.log(`\n餐厅合计导入: ${totalRes} 条\n`);

  // 4. Summary
  const att = await get("/api/attractions");
  const res = await get("/api/restaurants");
  const attCount = Array.isArray(att.data) ? att.data.length : "?";
  const resCount = Array.isArray(res.data) ? res.data.length : "?";
  console.log(`数据库总计: 景点=${attCount}, 餐厅=${resCount}`);
}

main().catch((e) => console.error("FATAL:", e));
