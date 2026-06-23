package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    @Query("SELECT m FROM Message m JOIN FETCH m.sender JOIN FETCH m.receiver WHERE " +
           "(m.sender.id = :a AND m.receiver.id = :b) OR " +
           "(m.sender.id = :b AND m.receiver.id = :a) " +
           "ORDER BY m.createdAt DESC")
    Page<Message> findConversation(@Param("a") Long userA, @Param("b") Long userB, Pageable pageable);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.sender.id = :senderId " +
           "AND m.receiver.id = :receiverId AND m.isRead = false")
    Long countUnread(@Param("senderId") Long senderId, @Param("receiverId") Long receiverId);

    @Query("SELECT m FROM Message m JOIN FETCH m.sender JOIN FETCH m.receiver WHERE " +
           "((m.sender.id = :me AND m.receiver.id = :other) OR " +
           " (m.sender.id = :other AND m.receiver.id = :me)) " +
           "AND m.createdAt > :since ORDER BY m.createdAt ASC")
    List<Message> findSince(@Param("me") Long me, @Param("other") Long other,
                            @Param("since") LocalDateTime since);
}
