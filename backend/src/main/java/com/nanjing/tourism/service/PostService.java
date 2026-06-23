package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.request.AddCommentRequest;
import com.nanjing.tourism.dto.response.CommentResponse;
import com.nanjing.tourism.dto.response.PostResponse;
import com.nanjing.tourism.entity.Post;
import com.nanjing.tourism.entity.PostComment;
import com.nanjing.tourism.entity.PostLike;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.repository.PostCommentRepository;
import com.nanjing.tourism.repository.PostLikeRepository;
import com.nanjing.tourism.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final PostCommentRepository commentRepository;
    private final PostLikeRepository postLikeRepository;

    @Transactional(readOnly = true)
    public Page<PostResponse> listPosts(Pageable pageable, Long currentUserId) {
        return postRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(p -> enrichPost(p, currentUserId));
    }

    public PostResponse getPost(Long id, Long currentUserId) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("帖子不存在"));
        return enrichPost(post, currentUserId);
    }

    @Transactional
    public PostResponse createPost(User user, com.nanjing.tourism.dto.request.CreatePostRequest req) {
        Post post = Post.builder()
                .user(user).title(req.getTitle()).content(req.getContent())
                .images(req.getImages()).relatedTargetType(req.getRelatedTargetType())
                .relatedTargetId(req.getRelatedTargetId()).likesCount(0).commentsCount(0)
                .build();
        post = postRepository.save(post);
        return enrichPost(post, user.getId());
    }

    @Transactional
    public void deletePost(Long postId, User user) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("帖子不存在"));
        if (!post.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("只能删除自己的帖子");
        }
        postLikeRepository.deleteAllByPostId(postId);
        List<PostComment> all = commentRepository.findAllByPostId(postId);
        commentRepository.deleteAll(all);
        postRepository.delete(post);
    }

    // ── 评论 ──

    @Transactional
    public CommentResponse addComment(Long postId, User user, AddCommentRequest req) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("帖子不存在"));

        PostComment parent = null;
        if (req.getParentId() != null) {
            parent = commentRepository.findById(req.getParentId())
                    .orElseThrow(() -> new IllegalArgumentException("父评论不存在"));
        }

        PostComment c = PostComment.builder()
                .post(post).user(user).parent(parent).content(req.getContent()).build();
        c = commentRepository.save(c);
        post.setCommentsCount((int) commentRepository.countByPostId(postId));
        postRepository.save(post);
        return toCommentResponse(c);
    }

    public List<CommentResponse> getComments(Long postId) {
        List<PostComment> roots = commentRepository.findRootByPostId(postId);
        List<CommentResponse> result = new ArrayList<>();
        for (PostComment root : roots) {
            CommentResponse cr = toCommentResponse(root);
            List<PostComment> children = commentRepository.findByParentId(root.getId());
            cr.setChildren(children.stream().map(this::toCommentResponse).toList());
            result.add(cr);
        }
        return result;
    }

    @Transactional
    public void deleteComment(Long commentId, User user) {
        PostComment c = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("评论不存在"));
        if (!c.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("只能删除自己的评论");
        }
        // 级联删子回复
        List<PostComment> children = commentRepository.findByParentId(commentId);
        commentRepository.deleteAll(children);
        commentRepository.delete(c);

        Post post = c.getPost();
        post.setCommentsCount((int) commentRepository.countByPostId(post.getId()));
        postRepository.save(post);
    }

    // ── 点赞 ──

    @Transactional
    public void toggleLike(Long postId, User user) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("帖子不存在"));
        postLikeRepository.findByUserIdAndPostId(user.getId(), postId)
                .ifPresentOrElse(
                        l -> postLikeRepository.delete(l),
                        () -> postLikeRepository.save(PostLike.builder()
                                .user(user).post(post).build())
                );
        post.setLikesCount((int) postLikeRepository.countByPostId(postId));
        postRepository.save(post);
    }

    // ── 内部 ──

    private CommentResponse toCommentResponse(PostComment c) {
        return CommentResponse.builder()
                .id(c.getId()).postId(c.getPost().getId())
                .parentId(c.getParent() != null ? c.getParent().getId() : null)
                .userId(c.getUser().getId()).nickname(c.getUser().getNickname())
                .avatar(c.getUser().getAvatar()).content(c.getContent())
                .createdAt(c.getCreatedAt() != null
                        ? c.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))
                        : null)
                .children(new ArrayList<>())
                .build();
    }

    private PostResponse enrichPost(Post p, Long currentUserId) {
        PostResponse r = PostResponse.from(p);
        if (currentUserId != null) {
            r.setLikedByMe(postLikeRepository.findByUserIdAndPostId(currentUserId, p.getId()).isPresent());
        }
        return r;
    }
}
