package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.request.CreateBookmarkRequest;
import com.nanjing.tourism.entity.Bookmark;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.repository.BookmarkRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;

    @Transactional
    public void toggleBookmark(User user, String targetType, Long targetId,
                               CreateBookmarkRequest req) {
        bookmarkRepository.findByUserIdAndTargetTypeAndTargetIdAndType(
                user.getId(), targetType, targetId, req.getType())
                .ifPresentOrElse(
                        bookmarkRepository::delete,
                        () -> bookmarkRepository.save(Bookmark.builder()
                                .user(user)
                                .targetType(targetType)
                                .targetId(targetId)
                                .type(req.getType())
                                .build())
                );
    }

    public boolean isBookmarked(Long userId, String targetType, Long targetId, String type) {
        return bookmarkRepository.existsByUserIdAndTargetTypeAndTargetIdAndType(
                userId, targetType, targetId, type);
    }

    public List<Bookmark> getUserBookmarks(Long userId) {
        return bookmarkRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Bookmark> getUserBookmarksByType(Long userId, String type) {
        return bookmarkRepository.findByUserIdAndType(userId, type);
    }
}
