package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.request.CreateBookmarkRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.entity.Bookmark;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.service.BookmarkService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class BookmarkController {

    private final BookmarkService bookmarkService;

    @PostMapping("/api/{targetType}/{targetId}/bookmark")
    public ResponseEntity<ApiResponse<?>> toggleBookmark(
            @PathVariable String targetType,
            @PathVariable Long targetId,
            @Valid @RequestBody CreateBookmarkRequest req,
            @AuthenticationPrincipal User user) {
        bookmarkService.toggleBookmark(user, targetType, targetId, req);
        return ResponseEntity.ok(ApiResponse.ok("操作成功", null));
    }

    @GetMapping("/api/user/bookmarks")
    public ResponseEntity<ApiResponse<List<Bookmark>>> getBookmarks(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String type) {
        List<Bookmark> bookmarks = type != null
                ? bookmarkService.getUserBookmarksByType(user.getId(), type)
                : bookmarkService.getUserBookmarks(user.getId());
        return ResponseEntity.ok(ApiResponse.ok(bookmarks));
    }
}
