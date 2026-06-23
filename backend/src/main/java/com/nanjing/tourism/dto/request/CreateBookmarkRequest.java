package com.nanjing.tourism.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateBookmarkRequest {
    @NotBlank
    private String type;  // want_to_go, been_there
}
