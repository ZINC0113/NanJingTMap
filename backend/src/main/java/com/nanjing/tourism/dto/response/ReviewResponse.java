package com.nanjing.tourism.dto.response;

import com.nanjing.tourism.entity.Review;
import lombok.Builder;
import lombok.Data;

@Data @Builder
public class ReviewResponse {
    private Long id;
    private Long userId;
    private String nickname;
    private String avatar;
    private String targetType;
    private Long targetId;
    private Integer rating;
    private String content;
    private String images;
    private Integer likesCount;
    private Boolean likedByMe;
    private String createdAt;

    public static ReviewResponse from(Review r, Long currentUserId) {
        return ReviewResponse.builder()
                .id(r.getId())
                .userId(r.getUser().getId())
                .nickname(r.getUser().getNickname())
                .avatar(r.getUser().getAvatar())
                .targetType(r.getTargetType())
                .targetId(r.getTargetId())
                .rating(r.getRating())
                .content(r.getContent())
                .images(r.getImages())
                .likesCount(r.getLikesCount())
                .createdAt(r.getCreatedAt() != null ? r.getCreatedAt().toString() : null)
                .build();
    }
}
