package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    Page<Review> findByTargetTypeAndTargetIdOrderByCreatedAtDesc(String targetType, Long targetId, Pageable pageable);
    List<Review> findByUserIdOrderByCreatedAtDesc(Long userId);
    Page<Review> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    long countByTargetTypeAndTargetId(String targetType, Long targetId);
}
