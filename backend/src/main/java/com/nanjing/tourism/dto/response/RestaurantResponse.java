package com.nanjing.tourism.dto.response;

import com.nanjing.tourism.entity.Restaurant;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data @Builder
public class RestaurantResponse {
    private Long id;
    private String name;
    private String category;
    private Double lng;
    private Double lat;
    private String address;
    private String district;
    private String description;
    private String avgPrice;
    private String openingHours;
    private String signature;
    private String images;
    private Double ratingAvg;
    private String tags;
    private Integer reviewCount;
    private List<SourceInfo> sources;
    private long checkinCount;
    private long wantToGoCount;

    @Data @Builder
    public static class SourceInfo {
        private String platform;
        private String url;
        private Double platformRating;
        private String hotNote;
        private Integer hotNoteLikes;
    }

    public static RestaurantResponse from(Restaurant r) {
        return RestaurantResponse.builder()
                .id(r.getId()).name(r.getName()).category(r.getCategory().name())
                .lng(r.getLng()).lat(r.getLat()).address(r.getAddress())
                .district(r.getDistrict()).description(r.getDescription())
                .avgPrice(r.getAvgPrice()).openingHours(r.getOpeningHours())
                .signature(r.getSignature()).images(r.getImages())
                .ratingAvg(r.getRatingAvg()).tags(r.getTags())
                .reviewCount(r.getReviewCount())
                .build();
    }
}
