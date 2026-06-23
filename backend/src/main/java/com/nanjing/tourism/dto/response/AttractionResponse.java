package com.nanjing.tourism.dto.response;

import com.nanjing.tourism.entity.Attraction;
import lombok.Builder;
import lombok.Data;

@Data @Builder
public class AttractionResponse {
    private Long id;
    private String name;
    private String nameEn;
    private String category;
    private Double lng;
    private Double lat;
    private String address;
    private String district;
    private String description;
    private String detail;
    private String images;      // JSON array string
    private Double ratingAvg;
    private String ticketPrice;
    private String openingHours;
    private String bestSeason;
    private String tags;        // JSON array string
    private String source;
    private long checkinCount;
    private long wantToGoCount;

    public static AttractionResponse from(Attraction a) {
        return AttractionResponse.builder()
                .id(a.getId()).name(a.getName()).nameEn(a.getNameEn())
                .category(a.getCategory().name()).lng(a.getLng()).lat(a.getLat())
                .address(a.getAddress()).district(a.getDistrict())
                .description(a.getDescription()).detail(a.getDetail())
                .images(a.getImages()).ratingAvg(a.getRatingAvg())
                .ticketPrice(a.getTicketPrice()).openingHours(a.getOpeningHours())
                .bestSeason(a.getBestSeason()).tags(a.getTags()).source(a.getSource())
                .build();
    }
}
