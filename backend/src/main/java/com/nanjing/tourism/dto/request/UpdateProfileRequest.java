package com.nanjing.tourism.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {
    @Size(min = 2, max = 50)
    private String nickname;

    @Size(max = 500)
    private String avatar;

    @Size(max = 500)
    private String bio;
}
