package com.nanjing.tourism.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreateReviewRequest {
    @NotNull @Min(1) @Max(5)
    private Integer rating;

    @NotBlank @Size(max = 2000)
    private String content;

    private String images;  // JSON array string
}
