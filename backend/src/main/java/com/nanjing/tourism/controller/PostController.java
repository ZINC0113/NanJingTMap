package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.request.AddCommentRequest;
import com.nanjing.tourism.dto.request.CreatePostRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.CommentResponse;
import com.nanjing.tourism.dto.response.PostResponse;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<PostResponse>>> list(
            Pageable pageable, @AuthenticationPrincipal User currentUser) {
        Long uid = currentUser != null ? currentUser.getId() : null;
        return ResponseEntity.ok(ApiResponse.ok(postService.listPosts(pageable, uid)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PostResponse>> getById(
            @PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        Long uid = currentUser != null ? currentUser.getId() : null;
        return ResponseEntity.ok(ApiResponse.ok(postService.getPost(id, uid)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PostResponse>> create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreatePostRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("发布成功", postService.createPost(user, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> delete(
            @PathVariable Long id, @AuthenticationPrincipal User user) {
        postService.deletePost(id, user);
        return ResponseEntity.ok(ApiResponse.ok("已删除", null));
    }

    // ── 点赞 ──

    @PostMapping("/{id}/like")
    public ResponseEntity<ApiResponse<?>> toggleLike(
            @PathVariable Long id, @AuthenticationPrincipal User user) {
        postService.toggleLike(id, user);
        return ResponseEntity.ok(ApiResponse.ok("操作成功", null));
    }

    // ── 评论 ──

    @GetMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getComments(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(postService.getComments(id)));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<CommentResponse>> addComment(
            @PathVariable Long id, @AuthenticationPrincipal User user,
            @RequestBody AddCommentRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("评论成功",
                postService.addComment(id, user, req)));
    }

    @DeleteMapping("/comments/{id}")
    public ResponseEntity<ApiResponse<?>> deleteComment(
            @PathVariable Long id, @AuthenticationPrincipal User user) {
        postService.deleteComment(id, user);
        return ResponseEntity.ok(ApiResponse.ok("已删除", null));
    }
}
