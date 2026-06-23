package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.request.UpdateProfileRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.ReviewResponse;
import com.nanjing.tourism.dto.response.UserProfile;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.repository.UserRepository;
import com.nanjing.tourism.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfile>> myProfile(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getProfile(user.getId())));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfile>> updateProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody UpdateProfileRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("更新成功",
                userService.updateProfile(user.getId(), req)));
    }

    @GetMapping("/{id}/profile")
    public ResponseEntity<ApiResponse<UserProfile>> viewProfile(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getProfile(id)));
    }

    /** 我的旅行数据汇总 */
    @GetMapping("/travels")
    public ResponseEntity<ApiResponse<Map<String, Object>>> myTravels(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getTravels(user.getId())));
    }

    /** 搜索用户 */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<UserProfile>>> searchUsers(
            @AuthenticationPrincipal User currentUser,
            @RequestParam String q) {
        var page = userRepository.findByNicknameContainingOrEmailContaining(
                q, q, PageRequest.of(0, 20));
        List<UserProfile> results = page.getContent().stream()
                .filter(u -> !u.getId().equals(currentUser.getId()))
                .map(u -> UserProfile.builder()
                        .id(u.getId())
                        .nickname(u.getNickname())
                        .avatar(u.getAvatar())
                        .bio(u.getBio())
                        .role(u.getRole().name())
                        .createdAt(u.getCreatedAt().toString())
                        .attractionsVisited(0L)
                        .restaurantsVisited(0L)
                        .favorites(0L)
                        .reviews(0L)
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(results));
    }

    /** 我的评价列表 */
    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> myReviews(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUserReviews(user.getId(), page, size)));
    }
}
