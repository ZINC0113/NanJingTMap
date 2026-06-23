package com.nanjing.tourism.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class ContactListResponse {
    private List<ContactItem> contacts;
    private Long totalUnread;

    @Data @Builder
    public static class ContactItem {
        private Long contactId;
        private Long userId;
        private String nickname;
        private String avatar;
        private String lastMessage;
        private String lastMessageTime;
        private Long unreadCount;
    }
}
