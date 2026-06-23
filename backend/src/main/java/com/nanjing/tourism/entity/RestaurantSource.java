package com.nanjing.tourism.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "restaurant_sources")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RestaurantSource extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    private Restaurant restaurant;

    @Column(nullable = false, length = 20)
    private String platform;  // dianping, xiaohongshu, douyin

    @Column(length = 500)
    private String url;

    @Column(name = "platform_rating")
    private Double platformRating;

    @Column(name = "hot_note", length = 500)
    private String hotNote;  // 热门评价摘要

    @Column(name = "hot_note_likes")
    private Integer hotNoteLikes;
}
