package com.nanjing.tourism.dto.response;

import com.nanjing.tourism.entity.User;
import lombok.Builder;
import lombok.Data;

@Data @Builder
public class UserProfile {
    private Long id;
    private String nickname;
    private String avatar;
    private String bio;
    private String role;
    private String createdAt;

    // Stats
    private long attractionsVisited;
    private long restaurantsVisited;
    private long favorites;
    private long reviews;

    public static UserProfile from(User user) {
        return UserProfile.builder()
                .id(user.getId())
                .nickname(user.getNickname())
                .avatar(user.getAvatar())
                .bio(user.getBio())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)
                .build();
    }
}
