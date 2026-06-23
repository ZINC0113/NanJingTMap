package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.PostComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PostCommentRepository extends JpaRepository<PostComment, Long> {
    @Query("SELECT c FROM PostComment c JOIN FETCH c.user WHERE c.post.id = :postId AND c.parent IS NULL ORDER BY c.createdAt ASC")
    List<PostComment> findRootByPostId(Long postId);

    @Query("SELECT c FROM PostComment c JOIN FETCH c.user WHERE c.parent.id = :parentId ORDER BY c.createdAt ASC")
    List<PostComment> findByParentId(Long parentId);

    @Query("SELECT c FROM PostComment c JOIN FETCH c.user WHERE c.post.id = :postId ORDER BY c.createdAt ASC")
    List<PostComment> findAllByPostId(Long postId);

    long countByPostId(Long postId);
}
