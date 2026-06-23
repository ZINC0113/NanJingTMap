package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.request.CreateReviewRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.ReviewResponse;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/api/{targetType}/{targetId}/reviews")
    public ResponseEntity<ApiResponse<Page<ReviewResponse>>> getReviews(
            @PathVariable String targetType,
            @PathVariable Long targetId,
            @AuthenticationPrincipal User currentUser,
            Pageable pageable) {
        Long userId = currentUser != null ? currentUser.getId() : null;
        return ResponseEntity.ok(ApiResponse.ok(
                reviewService.getReviews(targetType, targetId, userId, pageable)));
    }

    @PostMapping("/api/{targetType}/{targetId}/review")
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(
            @PathVariable String targetType,
            @PathVariable Long targetId,
            @Valid @RequestBody CreateReviewRequest req,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok("评价发表成功",
                reviewService.createReview(user, targetType, targetId, req)));
    }

    @PostMapping("/api/reviews/{id}/like")
    public ResponseEntity<ApiResponse<?>> likeReview(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        reviewService.likeReview(id, user);
        return ResponseEntity.ok(ApiResponse.ok("操作成功", null));
    }

    @DeleteMapping("/api/reviews/{id}")
    public ResponseEntity<ApiResponse<?>> deleteReview(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        reviewService.deleteReview(id, user);
        return ResponseEntity.ok(ApiResponse.ok("已删除", null));
    }
}
