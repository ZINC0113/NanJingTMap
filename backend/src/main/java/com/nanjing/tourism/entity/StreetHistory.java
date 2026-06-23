package com.nanjing.tourism.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "street_history")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StreetHistory extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "street_id", nullable = false)
    private Street street;

    @Column(nullable = false, length = 50)
    private String era;  // 六朝, 宋元, 明清, 民国, ...

    @Column(name = "start_year")
    private Integer startYear;

    @Column(name = "end_year")
    private Integer endYear;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "sort_order")
    private Integer sortOrder;
}
