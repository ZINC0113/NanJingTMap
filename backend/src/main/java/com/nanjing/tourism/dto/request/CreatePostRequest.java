package com.nanjing.tourism.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreatePostRequest {
    @NotBlank @Size(max = 200)
    private String title;

    @NotBlank @Size(max = 5000)
    private String content;

    private String images;

    private String relatedTargetType;
    private Long relatedTargetId;
}

