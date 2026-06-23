package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.request.CreateReviewRequest;
import com.nanjing.tourism.dto.response.ReviewResponse;
import com.nanjing.tourism.entity.*;
import com.nanjing.tourism.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;

import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ReviewLikeRepository likeRepository;
    private final AttractionRepository attractionRepository;
    private final RestaurantRepository restaurantRepository;

    public Page<ReviewResponse> getReviews(String targetType, Long targetId,
                                            Long currentUserId, Pageable pageable) {
        Page<Review> reviews = reviewRepository
                .findByTargetTypeAndTargetIdOrderByCreatedAtDesc(targetType, targetId, pageable);
        return reviews.map(r -> enrich(r, currentUserId));
    }

    @Transactional
    public ReviewResponse createReview(User user, String targetType, Long targetId,
                                        CreateReviewRequest req) {
        // Validate target exists
        if ("attraction".equals(targetType)) {
            attractionRepository.findById(targetId)
                    .orElseThrow(() -> new IllegalArgumentException("景点不存在"));
        } else if ("restaurant".equals(targetType)) {
            restaurantRepository.findById(targetId)
                    .orElseThrow(() -> new IllegalArgumentException("美食不存在"));
        }

        Review review = Review.builder()
                .user(user)
                .targetType(targetType)
                .targetId(targetId)
                .rating(req.getRating())
                .content(req.getContent())
                .images(req.getImages())
                .likesCount(0)
                .build();
        review = reviewRepository.save(review);

        // Update avg rating
        updateAvgRating(targetType, targetId);

        return ReviewResponse.from(review, user.getId());
    }

    @Transactional
    public void likeReview(Long reviewId, User user) {
        reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("评价不存在"));

        likeRepository.findByUserIdAndReviewId(user.getId(), reviewId)
                .ifPresentOrElse(
                        l -> likeRepository.delete(l),
                        () -> {
                            likeRepository.save(ReviewLike.builder()
                                    .user(user)
                                    .review(reviewRepository.getReferenceById(reviewId))
                                    .build());
                        }
                );

        Review review = reviewRepository.findById(reviewId).orElseThrow();
        review.setLikesCount((int) likeRepository.countByReviewId(reviewId));
        reviewRepository.save(review);
    }

    @Transactional
    public void deleteReview(Long reviewId, User user) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("评价不存在"));
        if (!review.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("只能删除自己的评价");
        }
        String targetType = review.getTargetType();
        Long targetId = review.getTargetId();
        reviewRepository.delete(review);
        updateAvgRating(targetType, targetId);
    }

    private ReviewResponse enrich(Review r, Long currentUserId) {
        ReviewResponse resp = ReviewResponse.from(r, currentUserId);
        if (currentUserId != null) {
            resp.setLikedByMe(likeRepository
                    .findByUserIdAndReviewId(currentUserId, r.getId()).isPresent());
        }
        return resp;
    }

    public List<ReviewResponse> getUserReviews(Long userId, Pageable pageable) {
        return reviewRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(r -> enrich(r, userId)).getContent();
    }

    private void updateAvgRating(String targetType, Long targetId) {
        long count = reviewRepository.countByTargetTypeAndTargetId(targetType, targetId);
        if (count == 0) return;

        List<Review> reviews = reviewRepository
                .findByTargetTypeAndTargetIdOrderByCreatedAtDesc(targetType, targetId, Pageable.unpaged())
                .getContent();
        double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(0);

        if ("attraction".equals(targetType)) {
            attractionRepository.findById(targetId).ifPresent(a -> {
                a.setRatingAvg(Math.round(avg * 10.0) / 10.0);
                attractionRepository.save(a);
            });
        } else if ("restaurant".equals(targetType)) {
            restaurantRepository.findById(targetId).ifPresent(r -> {
                r.setRatingAvg(Math.round(avg * 10.0) / 10.0);
                restaurantRepository.save(r);
            });
        }
    }
}
