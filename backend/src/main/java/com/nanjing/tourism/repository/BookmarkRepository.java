package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    List<Bookmark> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Bookmark> findByUserIdAndType(Long userId, String type);
    Optional<Bookmark> findByUserIdAndTargetTypeAndTargetIdAndType(Long userId, String targetType, Long targetId, String type);
    boolean existsByUserIdAndTargetTypeAndTargetIdAndType(Long userId, String targetType, Long targetId, String type);
    long countByTargetTypeAndTargetIdAndType(String targetType, Long targetId, String type);
    long countByUserIdAndTargetTypeAndType(Long userId, String targetType, String type);
    long countByUserIdAndType(Long userId, String type);
}
