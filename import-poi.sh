#!/bin/bash
# 批量导入高德 POI
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nanjing.com","password":"admin123"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

for kw in "公园" "博物馆" "寺庙" "纪念馆" "广场" "故居"; do
  echo "=== 导入：$kw ==="
  curl -s -X POST http://localhost:8080/api/admin/import-poi \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"keyword\":\"$kw\",\"type\":\"attraction\"}"
  echo ""
  sleep 1
done

echo ""
echo "=== 导入：餐厅 ==="
curl -s -X POST http://localhost:8080/api/admin/import-poi \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"keyword":"餐厅","type":"restaurant"}'
echo ""
