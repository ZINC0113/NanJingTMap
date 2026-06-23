package com.nanjing.tourism.dto.request;

import lombok.Data;

@Data
public class ImportPoiRequest {
    private String keyword = "景点";
    private String type = "attraction";   // attraction | restaurant
    private String district;              // 玄武/xuanwu 等，null=全南京
}
