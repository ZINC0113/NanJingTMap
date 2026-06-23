package com.nanjing.tourism.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "route_waypoints")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RouteWaypoint extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "route_id", nullable = false)
    private Route route;

    @Column(name = "target_type", nullable = false, length = 20)
    private String targetType;  // attraction, restaurant

    @Column(name = "target_id", nullable = false)
    private Long targetId;

    @Column(name = "sort_order")
    private Integer sortOrder;
}
