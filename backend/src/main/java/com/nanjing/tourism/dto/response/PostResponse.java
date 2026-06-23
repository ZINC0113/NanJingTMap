package com.nanjing.tourism.dto.response;

import com.nanjing.tourism.entity.Post;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data @Builder
public class PostResponse {
    private Long id;
    private Long userId;
    private String nickname;
    private String avatar;
    private String title;
    private String content;
    private String images;
    private String relatedTargetType;
    private Long relatedTargetId;
    private Integer likesCount;
    private Integer commentsCount;
    private Boolean likedByMe;
    private String createdAt;

    public static PostResponse from(Post p) {
        return PostResponse.builder()
                .id(p.getId())
                .userId(p.getUser().getId())
                .nickname(p.getUser().getNickname())
                .avatar(p.getUser().getAvatar())
                .title(p.getTitle())
                .content(p.getContent())
                .images(p.getImages())
                .relatedTargetType(p.getRelatedTargetType())
                .relatedTargetId(p.getRelatedTargetId())
                .likesCount(p.getLikesCount())
                .commentsCount(p.getCommentsCount())
                .createdAt(p.getCreatedAt() != null ? p.getCreatedAt().toString() : null)
                .build();
    }
}
