package com.nanjing.tourism.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "streets")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Street extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 30)
    private String district;

    @Column(nullable = false, length = 30)
    private String type;  // street, area, historic-district

    @Column(name = "center_lng")
    private Double centerLng;

    @Column(name = "center_lat")
    private Double centerLat;

    @Column(name = "boundary_json", columnDefinition = "TEXT")
    private String boundaryJson;  // GeoJSON Polygon coordinates

    @Column(length = 50)
    private String area;

    @Column(length = 50)
    private String population;

    @Column(length = 500)
    private String image;

    @Column(length = 500)
    private String source;
}
