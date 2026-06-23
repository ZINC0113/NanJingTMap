package com.nanjing.tourism.service;

import com.nanjing.tourism.entity.Attraction;
import com.nanjing.tourism.entity.Restaurant;
import com.nanjing.tourism.repository.AttractionRepository;
import com.nanjing.tourism.repository.RestaurantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 调用高德 Web API POI 搜索，导入南京景点/餐厅基础数据。
 * API 文档：https://lbs.amap.com/api/webservice/guide/api/search
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AmapService {

    private static final String BASE_URL = "https://restapi.amap.com/v3";
    private static final int PAGE_SIZE = 20;
    private static final int MAX_PAGES = 5;

    private final AttractionRepository attractionRepository;
    private final RestaurantRepository restaurantRepository;

    @Value("${amap.key:}")
    private String amapKey;

    private final WebClient webClient = WebClient.create(BASE_URL);

    /**
     * 导入景点 POI
     * @param keyword  搜索关键词（如 "景点"、"公园"、"博物馆"）
     * @param district 行政区划（如 "xuanwu"、"qinhuai"），null 表示全南京
     * @return 导入条数
     */
    @Transactional
    public int importAttractions(String keyword, String district) {
        if (amapKey == null || amapKey.isBlank()) {
            throw new IllegalStateException("请在 application.yml 中配置 amap.key");
        }

        int imported = 0;
        for (int page = 1; page <= MAX_PAGES; page++) {
            try {
                String url = buildUrl("景点", keyword, "320100", PAGE_SIZE, page);
                Map<?, ?> resp = webClient.get().uri(url).retrieve().bodyToMono(Map.class).block();

                if (resp == null || !"1".equals(String.valueOf(resp.get("status")))) {
                    log.warn("高德 API 返回异常: {}", resp);
                    break;
                }

                List<?> pois = (List<?>) resp.get("pois");
                if (pois == null || pois.isEmpty()) break;

                for (Object obj : pois) {
                    @SuppressWarnings("unchecked")
                    Map<String, String> poi = (Map<String, String>) obj;

                    String name = poi.get("name");
                    if (name == null || name.isBlank()) continue;

                    // 去重
                    if (attractionRepository.existsByName(name)) {
                        log.debug("跳过已存在: {}", name);
                        continue;
                    }

                    Attraction a = mapToAttraction(poi, district);
                    attractionRepository.save(a);
                    imported++;
                    log.info("导入景点: {} ({})", a.getName(), a.getCategory());
                }

                // 限流：每页之间间隔 500ms
                Thread.sleep(500);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            } catch (Exception e) {
                log.error("导入 POI 第 {} 页失败: {}", page, e.getMessage());
            }
        }

        log.info("景点导入完成，共导入 {} 条", imported);
        return imported;
    }

    /**
     * 导入餐厅 POI
     */
    @Transactional
    public int importRestaurants(String keyword) {
        if (amapKey == null || amapKey.isBlank()) {
            throw new IllegalStateException("请在 application.yml 中配置 amap.key");
        }

        int imported = 0;
        for (int page = 1; page <= MAX_PAGES; page++) {
            try {
                String url = buildUrl("餐饮", keyword, "320100", PAGE_SIZE, page);
                Map<?, ?> resp = webClient.get().uri(url).retrieve().bodyToMono(Map.class).block();

                if (resp == null || !"1".equals(String.valueOf(resp.get("status")))) {
                    log.warn("高德 API 返回异常: {}", resp);
                    break;
                }

                List<?> pois = (List<?>) resp.get("pois");
                if (pois == null || pois.isEmpty()) break;

                for (Object obj : pois) {
                    @SuppressWarnings("unchecked")
                    Map<String, String> poi = (Map<String, String>) obj;

                    String name = poi.get("name");
                    if (name == null || name.isBlank()) continue;

                    if (restaurantRepository.existsByName(name)) {
                        log.debug("跳过已存在: {}", name);
                        continue;
                    }

                    Restaurant r = mapToRestaurant(poi);
                    restaurantRepository.save(r);
                    imported++;
                    log.info("导入餐厅: {} ({})", r.getName(), r.getCategory());
                }

                Thread.sleep(500);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            } catch (Exception e) {
                log.error("导入 POI 第 {} 页失败: {}", page, e.getMessage());
            }
        }

        log.info("餐厅导入完成，共导入 {} 条", imported);
        return imported;
    }

    // === 内部工具 ===

    private String buildUrl(String types, String keywords, String city, int offset, int page) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(BASE_URL + "/place/text")
                .queryParam("key", amapKey)
                .queryParam("keywords", keywords != null ? keywords : types)
                .queryParam("city", city)
                .queryParam("citylimit", "true")
                .queryParam("offset", offset)
                .queryParam("page", page)
                .queryParam("extensions", "all");
        // types 只在传入了有效高德 POI 分类代码时才添加（如 "110000|120000"）
        // 中文关键词直接用 keywords 搜索即可
        if (types != null && types.matches("\\d{6}(\\|\\d{6})*")) {
            builder.queryParam("types", types);
        }
        return builder.build(false).toUriString();
    }

    private Attraction mapToAttraction(Map<String, String> poi, String districtOverride) {
        String name = poi.get("name");
        String type = poi.getOrDefault("type", "");
        String[] loc = poi.getOrDefault("location", "0,0").split(",");
        double lng = Double.parseDouble(loc[0]);
        double lat = Double.parseDouble(loc[1]);
        String address = poi.getOrDefault("address", "");
        String district = resolveDistrict(poi.getOrDefault("adname", ""), districtOverride);
        String[] photoInfo = extractPhotos(poi);

        // 分类映射：高德大类 → Attraction.Category
        Attraction.Category category = inferAttractionCategory(type, name);

        Attraction a = new Attraction();
        a.setName(name);
        a.setCategory(category);
        a.setLng(lng);
        a.setLat(lat);
        a.setAddress(address);
        a.setDistrict(district);
        a.setDescription(buildDescription(poi, photoInfo));
        a.setImages(photoInfo != null ? toJsonArray(photoInfo[0]) : null);
        a.setTicketPrice(poi.getOrDefault("biz_ext_cost", ""));
        a.setOpeningHours(poi.getOrDefault("biz_ext.open_time", ""));
        a.setRatingAvg(parseRating(poi.get("biz_ext.rating")));
        a.setTags(toJsonArray(type));
        a.setSource("高德POI");
        return a;
    }

    private Restaurant mapToRestaurant(Map<String, String> poi) {
        String name = poi.get("name");
        String type = poi.getOrDefault("type", "");
        String[] loc = poi.getOrDefault("location", "0,0").split(",");
        double lng = Double.parseDouble(loc[0]);
        double lat = Double.parseDouble(loc[1]);
        String address = poi.getOrDefault("address", "");
        String district = resolveDistrict(poi.getOrDefault("adname", ""), null);

        Restaurant.Category category = inferRestaurantCategory(type, name);

        Restaurant r = new Restaurant();
        r.setName(name);
        r.setCategory(category);
        r.setLng(lng);
        r.setLat(lat);
        r.setAddress(address);
        r.setDistrict(district);
        r.setDescription("来自高德POI数据");
        r.setAvgPrice(poi.getOrDefault("biz_ext.cost", ""));
        r.setOpeningHours(poi.getOrDefault("biz_ext.open_time", ""));
        r.setRatingAvg(parseRating(poi.get("biz_ext.rating")));
        r.setTags(toJsonArray(type));
        return r;
    }

    private Attraction.Category inferAttractionCategory(String type, String name) {
        String t = type.toLowerCase();
        if (t.contains("风景") || t.contains("公园") || t.contains("自然") || t.contains("山") || t.contains("湖") || t.contains("江")) {
            return Attraction.Category.natural;
        }
        if (t.contains("博物馆") || t.contains("展览") || t.contains("文化宫") || t.contains("美术馆") || t.contains("图书馆")) {
            return Attraction.Category.cultural;
        }
        if (t.contains("纪念") || t.contains("陵") || t.contains("碑") || t.contains("烈士") || t.contains("故居")) {
            return Attraction.Category.memorial;
        }
        if (t.contains("现代") || t.contains("广场") || t.contains("购物") || t.contains("商圈") || t.contains("步行街")) {
            return Attraction.Category.modern;
        }
        // 默认：包含 "寺"、"庙"、"宫"、"遗址" 等 → historical
        return Attraction.Category.historical;
    }

    private Restaurant.Category inferRestaurantCategory(String type, String name) {
        String t = type.toLowerCase();
        if (t.contains("小吃") || t.contains("快餐") || name.contains("锅贴") || name.contains("馄饨") || name.contains("包子")) {
            return Restaurant.Category.snack;
        }
        if (t.contains("甜品") || t.contains("面包") || t.contains("咖啡") || t.contains("奶茶") || t.contains("蛋糕")) {
            return Restaurant.Category.dessert;
        }
        if (t.contains("面馆") || t.contains("面") || t.contains("米线") || t.contains("粉")) {
            return Restaurant.Category.noodle;
        }
        if (t.contains("老字号") || name.contains("老店") || name.contains("百年")) {
            return Restaurant.Category.timehonored;
        }
        return Restaurant.Category.formal; // 默认正餐
    }

    private String resolveDistrict(String adname, String override) {
        if (override != null && !override.isBlank()) return override;
        if (adname == null || adname.isBlank()) return "xuanwu";
        for (String d : new String[]{"xuanwu","qinhuai","jianye","gulou","qixia","yuhuatai","jiangning","pukou","luhe","lishui","gaochun"}) {
            if (adname.contains(DISTRICT_HINT.getOrDefault(d, ""))) return d;
        }
        return "xuanwu";
    }

    private static final Map<String, String> DISTRICT_HINT = new HashMap<>();
    static {
        DISTRICT_HINT.put("xuanwu", "玄武");
        DISTRICT_HINT.put("qinhuai", "秦淮");
        DISTRICT_HINT.put("jianye", "建邺");
        DISTRICT_HINT.put("gulou", "鼓楼");
        DISTRICT_HINT.put("qixia", "栖霞");
        DISTRICT_HINT.put("yuhuatai", "雨花台");
        DISTRICT_HINT.put("jiangning", "江宁");
        DISTRICT_HINT.put("pukou", "浦口");
        DISTRICT_HINT.put("luhe", "六合");
        DISTRICT_HINT.put("lishui", "溧水");
        DISTRICT_HINT.put("gaochun", "高淳");
    }

    private String[] extractPhotos(Map<String, String> poi) {
        try {
            String photos = poi.get("photos");
            if (photos != null && !photos.isBlank()) {
                return photos.split("\\|");
            }
        } catch (Exception ignored) {}
        return null;
    }

    private String buildDescription(Map<String, String> poi, String[] photos) {
        StringBuilder sb = new StringBuilder();
        String type = poi.get("type");
        if (type != null && !type.isBlank()) {
            sb.append(type).append("。");
        }
        sb.append("位于南京市").append(poi.getOrDefault("adname", ""));
        sb.append(poi.getOrDefault("address", ""));
        String cost = poi.getOrDefault("biz_ext.cost", "");
        if (!cost.isBlank()) sb.append("。参考消费：").append(cost);
        return sb.toString();
    }

    private String toJsonArray(String... items) {
        if (items == null || items.length == 0) return "[]";
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (String item : items) {
            if (item == null || item.isBlank()) continue;
            if (!first) sb.append(",");
            sb.append("\"").append(item.replace("\"", "\\\"")).append("\"");
            first = false;
        }
        sb.append("]");
        return sb.toString();
    }

    private Double parseRating(String s) {
        if (s == null || s.isBlank()) return null;
        try {
            return Double.parseDouble(s);
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
