package com.nanjing.tourism.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data @Builder
public class CommentResponse {
    private Long id;
    private Long postId;
    private Long parentId;
    private Long userId;
    private String nickname;
    private String avatar;
    private String content;
    private String createdAt;
    private List<CommentResponse> children;
}
