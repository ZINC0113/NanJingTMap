package com.nanjing.tourism.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "attractions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Attraction extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "name_en", length = 200)
    private String nameEn;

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
    private String district;  // xuanwu, qinhuai, ...

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String detail;

    @Column(columnDefinition = "TEXT")
    private String images;  // JSON array ["url1","url2"]

    @Column(name = "rating_avg")
    private Double ratingAvg;

    @Column(name = "ticket_price", length = 50)
    private String ticketPrice;

    @Column(name = "opening_hours", length = 100)
    private String openingHours;

    @Column(name = "best_season", length = 50)
    private String bestSeason;

    @Column(columnDefinition = "TEXT")
    private String tags;  // JSON array

    @Column(length = 500)
    private String source;

    public enum Category {
        historical, natural, cultural, memorial, modern
    }
}
