package com.nanjing.tourism.dto.request;

import lombok.Data;

@Data
public class AddCommentRequest {
    private String content;
    private Long parentId;
}
