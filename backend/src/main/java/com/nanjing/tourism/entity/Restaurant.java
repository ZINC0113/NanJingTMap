package com.nanjing.tourism.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "restaurants")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Restaurant extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Category category;

    @Column(nullable = false)
    private Double lng;

    @Column(nullable = false)
    private Double lat;

    @Column(length = 300)
    private String address;

    @Column(nullable = false, length = 30)
    private String district;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "avg_price", length = 20)
    private String avgPrice;

    @Column(name = "opening_hours", length = 100)
    private String openingHours;

    @Column(columnDefinition = "TEXT")
    private String signature;  // JSON array of signature dishes

    @Column(columnDefinition = "TEXT")
    private String images;

    @Column(name = "rating_avg")
    private Double ratingAvg;

    @Column(columnDefinition = "TEXT")
    private String tags;

    @Column(name = "review_count")
    private Integer reviewCount;

    public enum Category {
        snack, formal, dessert, noodle, timehonored
    }
}
