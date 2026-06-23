package com.nanjing.tourism.dto.response;

import com.nanjing.tourism.entity.Street;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data @Builder
public class StreetResponse {
    private Long id;
    private String name;
    private String district;
    private String type;
    private Double centerLng;
    private Double centerLat;
    private String boundaryJson;
    private String area;
    private String population;
    private String image;
    private String source;
    private List<HistoryPeriodResponse> history;
    private List<LandmarkInfo> landmarks;

    @Data @Builder
    public static class HistoryPeriodResponse {
        private Long id;
        private String era;
        private Integer startYear;
        private Integer endYear;
        private String summary;
        private List<EventInfo> events;
    }

    @Data @Builder
    public static class EventInfo {
        private Long id;
        private String yearLabel;
        private String title;
        private String description;
        private String image;
    }

    @Data @Builder
    public static class LandmarkInfo {
        private String targetType;  // attraction/restaurant
        private Long targetId;
        private String name;
    }

    public static StreetResponse from(Street s) {
        return StreetResponse.builder()
                .id(s.getId()).name(s.getName()).district(s.getDistrict())
                .type(s.getType()).centerLng(s.getCenterLng()).centerLat(s.getCenterLat())
                .boundaryJson(s.getBoundaryJson()).area(s.getArea())
                .population(s.getPopulation()).image(s.getImage()).source(s.getSource())
                .build();
    }
}
