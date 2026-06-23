package com.nanjing.tourism.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "history_events")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HistoryEvent extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "period_id", nullable = false)
    private StreetHistory period;

    @Column(name = "year_label", nullable = false, length = 50)
    private String yearLabel;  // "1368年 (明洪武元年)"

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 500)
    private String image;
}
