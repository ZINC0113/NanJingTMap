package com.nanjing.tourism.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "routes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Route extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "total_distance", length = 50)
    private String totalDistance;  // "约 5.2 公里"

    @Column(name = "estimated_hours", length = 20)
    private String estimatedHours;  // "约 3-4 小时"

    @Column(columnDefinition = "TEXT")
    private String tags;

    @Column(columnDefinition = "TEXT")
    private String images;

    @Column(name = "likes_count")
    private Integer likesCount;
}
