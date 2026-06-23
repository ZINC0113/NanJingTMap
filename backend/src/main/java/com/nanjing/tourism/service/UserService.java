package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.request.UpdateProfileRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.ReviewResponse;
import com.nanjing.tourism.dto.response.UserProfile;
import com.nanjing.tourism.entity.Bookmark;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final BookmarkRepository bookmarkRepository;
    private final ReviewRepository reviewRepository;
    private final ReviewService reviewService;

    public UserProfile getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("用户不存在"));
        UserProfile profile = UserProfile.from(user);

        // 正确统计：按 userId + targetType + type 查询
        profile.setAttractionsVisited(bookmarkRepository
                .countByUserIdAndTargetTypeAndType(userId, "attraction", "been_there"));
        profile.setRestaurantsVisited(bookmarkRepository
                .countByUserIdAndTargetTypeAndType(userId, "restaurant", "been_there"));
        profile.setFavorites(bookmarkRepository
                .countByUserIdAndType(userId, "want_to_go"));
        profile.setReviews(reviewRepository
                .findByUserIdOrderByCreatedAtDesc(userId).size());
        return profile;
    }

    public UserProfile updateProfile(Long userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("用户不存在"));
        if (req.getNickname() != null) user.setNickname(req.getNickname());
        if (req.getAvatar() != null) user.setAvatar(req.getAvatar());
        if (req.getBio() != null) user.setBio(req.getBio());
        user = userRepository.save(user);
        return getProfile(user.getId());
    }

    /**
     * 获取用户旅行数据汇总：统计 + 打卡列表 + 最近评价
     */
    public Map<String, Object> getTravels(Long userId) {
        UserProfile profile = getProfile(userId);

        // 打卡列表（按时间倒序）
        List<Bookmark> checkins = bookmarkRepository.findByUserIdAndType(userId, "been_there");
        List<Bookmark> wantToGo = bookmarkRepository.findByUserIdAndType(userId, "want_to_go");

        // 最近评价
        List<ReviewResponse> reviews = reviewService.getUserReviews(userId, Pageable.ofSize(20));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("profile", profile);
        result.put("checkins", checkins);
        result.put("wantToGo", wantToGo);
        result.put("reviews", reviews);
        return result;
    }

    /**
     * 获取用户评价列表（分页）
     */
    public List<ReviewResponse> getUserReviews(Long userId, int page, int size) {
        return reviewService.getUserReviews(userId, Pageable.ofSize(size).withPage(page));
    }
}
