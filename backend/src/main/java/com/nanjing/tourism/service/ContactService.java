package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.response.ContactListResponse;
import com.nanjing.tourism.dto.response.ContactListResponse.ContactItem;
import com.nanjing.tourism.entity.Contact;
import com.nanjing.tourism.entity.Message;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.repository.ContactRepository;
import com.nanjing.tourism.repository.MessageRepository;
import com.nanjing.tourism.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    public ContactListResponse getContacts(Long userId) {
        List<Contact> contacts = contactRepository.findAllByUserId(userId);
        List<ContactItem> items = new ArrayList<>();
        long totalUnread = 0;

        for (Contact c : contacts) {
            Long otherId = c.getUser().getId().equals(userId)
                    ? c.getContact().getId() : c.getUser().getId();
            User other = c.getUser().getId().equals(userId)
                    ? c.getContact() : c.getUser();

            Long unread = messageRepository.countUnread(otherId, userId);
            totalUnread += unread;

            // 最后一条消息预览
            var page = messageRepository.findConversation(
                    userId, otherId, PageRequest.of(0, 1));
            String lastMsg = null;
            String lastTime = null;
            if (page.hasContent()) {
                Message last = page.getContent().get(0);
                lastMsg = last.getContent();
                if (lastMsg.length() > 30) lastMsg = lastMsg.substring(0, 30) + "…";
                lastTime = last.getCreatedAt()
                        .format(DateTimeFormatter.ofPattern("MM-dd HH:mm"));
            }

            items.add(ContactItem.builder()
                    .contactId(c.getId())
                    .userId(otherId)
                    .nickname(other.getNickname())
                    .avatar(other.getAvatar())
                    .lastMessage(lastMsg)
                    .lastMessageTime(lastTime)
                    .unreadCount(unread)
                    .build());
        }

        return ContactListResponse.builder()
                .contacts(items)
                .totalUnread(totalUnread)
                .build();
    }

    @Transactional
    public ContactItem addContact(Long userId, Long contactId) {
        if (userId.equals(contactId)) {
            throw new IllegalArgumentException("不能添加自己为联系人");
        }
        if (contactRepository.existsBetween(userId, contactId)) {
            throw new IllegalArgumentException("已是联系人");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("用户不存在"));
        User contact = userRepository.findById(contactId)
                .orElseThrow(() -> new IllegalArgumentException("目标用户不存在"));

        Contact c = Contact.builder().user(user).contact(contact).build();
        c = contactRepository.save(c);

        return ContactItem.builder()
                .contactId(c.getId())
                .userId(contactId)
                .nickname(contact.getNickname())
                .avatar(contact.getAvatar())
                .unreadCount(0L)
                .build();
    }

    @Transactional
    public void removeContact(Long userId, Long contactId) {
        Contact c = contactRepository.findBetween(userId, contactId)
                .orElseThrow(() -> new IllegalArgumentException("联系人关系不存在"));
        contactRepository.delete(c);
    }
}
