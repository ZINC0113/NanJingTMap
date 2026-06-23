package com.nanjing.tourism.config;

import com.nanjing.tourism.entity.*;
import com.nanjing.tourism.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final AttractionRepository attractionRepository;
    private final RestaurantRepository restaurantRepository;
    private final StreetRepository streetRepository;
    private final StreetHistoryRepository streetHistoryRepository;
    private final HistoryEventRepository historyEventRepository;
    private final RouteRepository routeRepository;
    private final RouteWaypointRepository waypointRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("数据已初始化，跳过");
            return;
        }

        log.info("开始初始化种子数据...");

        // === Users ===
        User admin = userRepository.save(new User("admin@nanjing.com", "金陵管理员",
                passwordEncoder.encode("admin123")));
        admin.setRole(User.Role.ADMIN);
        userRepository.save(admin);

        User test = userRepository.save(new User("test@nanjing.com", "旅行者小王",
                passwordEncoder.encode("test123")));

        // === Attractions ===
        Attraction zsl = createAttraction("中山陵", "Dr. Sun Yat-sen's Mausoleum",
                Attraction.Category.memorial, 118.848663, 32.064653,
                "南京市玄武区石象路7号", "xuanwu",
                "中山陵是中国近代伟大的民主革命先行者孙中山先生的陵寝及其附属纪念建筑群，坐落在南京紫金山南麓。陵墓面积8万余平方米，依山势而建，主要建筑有博爱坊、墓道、陵门、石阶、碑亭、祭堂和墓室等。",
                "免费", "08:30-17:00（周一闭馆）", "秋季",
                "[\"5A景区\",\"世界文化遗产\",\"民国建筑\"]",
                "https://baike.baidu.com/item/中山陵");
        zsl.setRatingAvg(4.8);
        attractionRepository.save(zsl);

        Attraction fzm = createAttraction("夫子庙—秦淮风光带", "Confucius Temple & Qinhuai River",
                Attraction.Category.historical, 118.793939, 32.022789,
                "南京市秦淮区贡院西街53号", "qinhuai",
                "夫子庙—秦淮风光带以夫子庙古建筑群为中心，以十里内秦淮河为轴线，集自然风光、山水园林、庙宇学堂、街市民居于一体，是中国最大的传统古街市。",
                "步行街免费", "全天", "春季/秋季",
                "[\"5A景区\",\"秦淮文化\",\"灯会\"]",
                "https://baike.baidu.com/item/夫子庙-秦淮风光带");
        fzm.setRatingAvg(4.6);
        attractionRepository.save(fzm);

        Attraction mxl = createAttraction("明孝陵", "Ming Xiaoling Mausoleum",
                Attraction.Category.historical, 118.840168, 32.058991,
                "南京市玄武区钟山风景名胜区内", "xuanwu",
                "明孝陵是明朝开国皇帝朱元璋与马皇后的合葬陵墓，是中国现存规模最大的古代帝王陵墓之一，2003年列入《世界遗产名录》。神道两侧排列着12对石像生，秋季石象路被誉为南京最美600米。",
                "70元", "06:30-18:30", "秋季",
                "[\"5A景区\",\"世界文化遗产\",\"明文化\",\"石象路\"]",
                "https://baike.baidu.com/item/明孝陵");
        mxl.setRatingAvg(4.7);
        attractionRepository.save(mxl);

        Attraction xwh = createAttraction("玄武湖", "Xuanwu Lake",
                Attraction.Category.natural, 118.800363, 32.074239,
                "南京市玄武区玄武巷1号", "xuanwu",
                "玄武湖是江南地区最大的城内公园，被誉为金陵明珠。湖中有五座人工岛——樱洲、菱洲、梁洲、翠洲、环洲，各具特色，由桥堤相连。",
                "免费", "06:00-22:00", "春季/夏季",
                "[\"AAAA景区\",\"城市公园\",\"赏花\"]",
                "https://baike.baidu.com/item/玄武湖");
        xwh.setRatingAvg(4.5);
        attractionRepository.save(xwh);

        Attraction njmuseum = createAttraction("南京博物院", "Nanjing Museum",
                Attraction.Category.cultural, 118.826269, 32.044704,
                "南京市玄武区中山东路321号", "xuanwu",
                "南京博物院是中国三大博物馆之一，馆藏文物43万余件。拥有历史馆、特展馆、数字馆、艺术馆、非遗馆、民国馆等六大场馆。",
                "免费（需预约）", "09:00-17:00（周一闭馆）", "全年",
                "[\"国家一级博物馆\",\"民国历史\",\"免费\"]",
                "https://baike.baidu.com/item/南京博物院");
        njmuseum.setRatingAvg(4.7);
        attractionRepository.save(njmuseum);

        Attraction lmd = createAttraction("老门东", "Laomendong Historic District",
                Attraction.Category.historical, 118.792500, 32.015800,
                "南京市秦淮区箍桶巷与剪子巷交汇处", "qinhuai",
                "老门东位于中华门以东，保留了大量的明清、民国时期传统民居建筑，经过修缮改造后，成为集文化、旅游、餐饮、非遗体验于一体的历史文化街区。",
                "免费", "全天", "春季/秋季",
                "[\"历史文化街区\",\"老城南\",\"非遗体验\"]",
                "https://baike.baidu.com/item/老门东");
        lmd.setRatingAvg(4.5);
        attractionRepository.save(lmd);

        // === Restaurants ===
        Restaurant ljq = createRestaurant("李记清真馆", Restaurant.Category.snack,
                118.7848, 32.0203, "南京市秦淮区打钉巷1号", "qinhuai",
                "南京最出名的牛肉锅贴，从早排到晚。锅贴底酥皮薄汁多，一口下去满嘴鲜香。",
                "¥32/人", "05:30-19:30",
                "[\"牛肉锅贴\",\"牛肉馄饨\",\"牛肉煎包\"]",
                "[\"百年老店\",\"秦淮八绝\",\"必吃榜\",\"排队王\"]");
        ljq.setRatingAvg(4.8);
        ljq.setReviewCount(389);
        restaurantRepository.save(ljq);

        Restaurant qfg = createRestaurant("奇芳阁", Restaurant.Category.timehonored,
                118.7916, 32.0210, "南京市秦淮区贡院西街12号", "qinhuai",
                "百年老字号清真菜馆，以牛肉锅贴和牛肉面闻名。环境朴素但味道正宗。",
                "¥28/人", "06:00-20:00",
                "[\"牛肉面\",\"牛肉锅贴\",\"牛杂汤\"]",
                "[\"百年老店\",\"秦淮八绝\"]");
        qfg.setRatingAvg(4.5);
        restaurantRepository.save(qfg);

        Restaurant llc = createRestaurant("刘长兴面馆", Restaurant.Category.noodle,
                118.8030, 32.0620, "南京市玄武区碑亭巷16号", "xuanwu",
                "南京老牌面馆，大肉面和小排面是招牌。汤头浓郁，面条劲道。",
                "¥22/人", "06:30-14:00, 17:00-20:30",
                "[\"大肉面\",\"小排面\",\"素鸡\"]",
                "[\"老字号\",\"南京面馆\"]");
        llc.setRatingAvg(4.6);
        restaurantRepository.save(llc);

        // === Streets ===
        Street fzmjq = createStreet("夫子庙—秦淮河街区", "qinhuai", "historic-district",
                118.793939, 32.022789,
                "[[118.789,32.028],[118.799,32.028],[118.799,32.018],[118.789,32.018]]",
                "约 2.5 km2", "常住约 2 万人", "https://baike.baidu.com/item/夫子庙-秦淮风光带");
        streetRepository.save(fzmjq);

        StreetHistory sh1 = createStreetHistory(fzmjq, "六朝", 229, 589,
                "六朝时期，秦淮河两岸已是繁华的商业区和贵族聚居地。", 1);
        sh1 = streetHistoryRepository.save(sh1);
        historyEventRepository.save(createHistoryEvent(sh1, "317年",
                "乌衣巷兴起", "东晋南渡后，王导、谢安等世家大族居于秦淮河南岸乌衣巷。"));
        historyEventRepository.save(createHistoryEvent(sh1, "南朝",
                "秦淮金粉繁华", "秦淮河畔成为士族文化和商业活动的中心。"));

        StreetHistory sh2 = createStreetHistory(fzmjq, "宋元", 960, 1368,
                "北宋时期建设夫子庙供奉孔子。", 2);
        sh2 = streetHistoryRepository.save(sh2);
        historyEventRepository.save(createHistoryEvent(sh2, "1034年",
                "夫子庙始建", "应天府在秦淮河北岸建文宣王庙，即夫子庙前身。"));

        StreetHistory sh3 = createStreetHistory(fzmjq, "明清", 1368, 1912,
                "明清时期是夫子庙—秦淮河的鼎盛时期。", 3);
        sh3 = streetHistoryRepository.save(sh3);
        historyEventRepository.save(createHistoryEvent(sh3, "明末清初",
                "秦淮八艳", "顾横波、董小宛等秦淮八艳为秦淮文化增添了传奇色彩。"));

        StreetHistory sh4 = createStreetHistory(fzmjq, "近现代", 1912, null,
                "民国时期秦淮河日渐衰落，1985年修复后重焕生机。", 4);
        sh4 = streetHistoryRepository.save(sh4);
        historyEventRepository.save(createHistoryEvent(sh4, "1985年",
                "大规模修复", "南京市政府启动夫子庙古建筑群修复工程。"));
        historyEventRepository.save(createHistoryEvent(sh4, "2010年",
                "评为5A景区", "夫子庙—秦淮河风光带被评定为国家5A级旅游景区。"));

        // === Route ===
        Route route = Route.builder()
                .name("经典一日游：中山陵 → 明孝陵 → 夫子庙 → 老门东")
                .description("南京经典一日游路线，上午游览钟山风景区，下午漫步秦淮河畔，晚上品尝秦淮美食。")
                .totalDistance("约 8.5 公里")
                .estimatedHours("约 6-8 小时")
                .tags("[\"经典路线\",\"一日游\",\"文化之旅\"]")
                .likesCount(256)
                .build();
        route = routeRepository.save(route);

        // Get the actual IDs
        Attraction savedZsl = attractionRepository.findAll().stream()
                .filter(a -> "中山陵".equals(a.getName())).findFirst().orElse(null);
        Attraction savedMxl = attractionRepository.findAll().stream()
                .filter(a -> "明孝陵".equals(a.getName())).findFirst().orElse(null);
        Attraction savedFzm = attractionRepository.findAll().stream()
                .filter(a -> a.getName().contains("夫子庙")).findFirst().orElse(null);
        Attraction savedLmd = attractionRepository.findAll().stream()
                .filter(a -> "老门东".equals(a.getName())).findFirst().orElse(null);

        if (savedZsl != null) {
            waypointRepository.save(RouteWaypoint.builder()
                    .route(route).targetType("attraction")
                    .targetId(savedZsl.getId()).sortOrder(1).build());
        }
        if (savedMxl != null) {
            waypointRepository.save(RouteWaypoint.builder()
                    .route(route).targetType("attraction")
                    .targetId(savedMxl.getId()).sortOrder(2).build());
        }
        if (savedFzm != null) {
            waypointRepository.save(RouteWaypoint.builder()
                    .route(route).targetType("attraction")
                    .targetId(savedFzm.getId()).sortOrder(3).build());
        }
        if (savedLmd != null) {
            waypointRepository.save(RouteWaypoint.builder()
                    .route(route).targetType("attraction")
                    .targetId(savedLmd.getId()).sortOrder(4).build());
        }

        log.info("种子数据初始化完成！");
        log.info("  管理员: admin@nanjing.com / admin123");
        log.info("  测试用户: test@nanjing.com / test123");
    }

    private Attraction createAttraction(String name, String nameEn,
            Attraction.Category category, double lng, double lat,
            String address, String district, String desc,
            String ticket, String hours, String season,
            String tags, String source) {
        Attraction a = new Attraction();
        a.setName(name);
        a.setNameEn(nameEn);
        a.setCategory(category);
        a.setLng(lng);
        a.setLat(lat);
        a.setAddress(address);
        a.setDistrict(district);
        a.setDescription(desc);
        a.setTicketPrice(ticket);
        a.setOpeningHours(hours);
        a.setBestSeason(season);
        a.setTags(tags);
        a.setSource(source);
        return a;
    }

    private Restaurant createRestaurant(String name, Restaurant.Category category,
            double lng, double lat, String address, String district,
            String desc, String price, String hours,
            String signature, String tags) {
        Restaurant r = new Restaurant();
        r.setName(name);
        r.setCategory(category);
        r.setLng(lng);
        r.setLat(lat);
        r.setAddress(address);
        r.setDistrict(district);
        r.setDescription(desc);
        r.setAvgPrice(price);
        r.setOpeningHours(hours);
        r.setSignature(signature);
        r.setTags(tags);
        r.setReviewCount(0);
        return r;
    }

    private Street createStreet(String name, String district, String type,
            double clng, double clat, String boundary, String area,
            String pop, String source) {
        Street s = new Street();
        s.setName(name);
        s.setDistrict(district);
        s.setType(type);
        s.setCenterLng(clng);
        s.setCenterLat(clat);
        s.setBoundaryJson(boundary);
        s.setArea(area);
        s.setPopulation(pop);
        s.setSource(source);
        return s;
    }

    private StreetHistory createStreetHistory(Street street, String era,
            Integer start, Integer end, String summary, int order) {
        StreetHistory sh = new StreetHistory();
        sh.setStreet(street);
        sh.setEra(era);
        sh.setStartYear(start);
        sh.setEndYear(end);
        sh.setSummary(summary);
        sh.setSortOrder(order);
        return sh;
    }

    private HistoryEvent createHistoryEvent(StreetHistory period,
            String yearLabel, String title, String desc) {
        HistoryEvent e = new HistoryEvent();
        e.setPeriod(period);
        e.setYearLabel(yearLabel);
        e.setTitle(title);
        e.setDescription(desc);
        return e;
    }
}
