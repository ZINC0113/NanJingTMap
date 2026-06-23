package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.request.SendMessageRequest;
import com.nanjing.tourism.dto.response.MessageResponse;
import com.nanjing.tourism.entity.Message;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.repository.MessageRepository;
import com.nanjing.tourism.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    public Page<MessageResponse> getMessages(Long userId, Long contactId, int page, int size) {
        Page<Message> msgs = messageRepository.findConversation(
                userId, contactId, PageRequest.of(page, size));
        return msgs.map(this::toResponse);
    }

    public List<MessageResponse> getMessagesSince(Long userId, Long contactId, LocalDateTime since) {
        List<Message> msgs = messageRepository.findSince(userId, contactId, since);
        return msgs.stream().map(this::toResponse).toList();
    }

    @Transactional
    public MessageResponse sendMessage(Long senderId, SendMessageRequest req) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new IllegalArgumentException("发送者不存在"));
        User receiver = userRepository.findById(req.getReceiverId())
                .orElseThrow(() -> new IllegalArgumentException("接收者不存在"));

        Message msg = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .content(req.getContent())
                .isRead(false)
                .build();
        msg = messageRepository.save(msg);
        return toResponse(msg);
    }

    @Transactional
    public void markAsRead(Long userId, Long contactId) {
        List<Message> unread = messageRepository.findSince(contactId, userId,
                LocalDateTime.of(2000, 1, 1, 0, 0));
        for (Message m : unread) {
            if (m.getReceiver().getId().equals(userId) && !m.getIsRead()) {
                m.setIsRead(true);
            }
        }
        messageRepository.saveAll(unread);
    }

    private MessageResponse toResponse(Message m) {
        return MessageResponse.builder()
                .id(m.getId())
                .senderId(m.getSender().getId())
                .senderNickname(m.getSender().getNickname())
                .senderAvatar(m.getSender().getAvatar())
                .receiverId(m.getReceiver().getId())
                .content(m.getContent())
                .isRead(m.getIsRead())
                .createdAt(m.getCreatedAt()
                        .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")))
                .build();
    }
}
