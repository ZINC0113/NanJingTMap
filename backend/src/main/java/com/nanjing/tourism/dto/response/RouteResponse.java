package com.nanjing.tourism.dto.response;

import com.nanjing.tourism.entity.Route;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data @Builder
public class RouteResponse {
    private Long id;
    private String name;
    private String description;
    private String totalDistance;
    private String estimatedHours;
    private String tags;
    private String images;
    private Integer likesCount;
    private List<WaypointInfo> waypoints;

    @Data @Builder
    public static class WaypointInfo {
        private String targetType;
        private Long targetId;
        private String name;
        private String category;
        private Double lng;
        private Double lat;
        private Double rating;
        private Integer sortOrder;
    }

    public static RouteResponse from(Route r) {
        return RouteResponse.builder()
                .id(r.getId()).name(r.getName()).description(r.getDescription())
                .totalDistance(r.getTotalDistance()).estimatedHours(r.getEstimatedHours())
                .tags(r.getTags()).images(r.getImages()).likesCount(r.getLikesCount())
                .build();
    }
}
