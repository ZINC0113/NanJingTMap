package com.nanjing.tourism.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data @AllArgsConstructor @Builder
public class AuthResponse {
    private String token;
    private Long userId;
    private String nickname;
    private String avatar;
    private String role;
}
