package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.request.SendMessageRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.MessageResponse;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @GetMapping("/{contactId}")
    public ResponseEntity<ApiResponse<Page<MessageResponse>>> getMessages(
            @AuthenticationPrincipal User user,
            @PathVariable Long contactId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                messageService.getMessages(user.getId(), contactId, page, size)));
    }

    @GetMapping("/{contactId}/since")
    public ResponseEntity<ApiResponse<List<MessageResponse>>> getMessagesSince(
            @AuthenticationPrincipal User user,
            @PathVariable Long contactId,
            @RequestParam String since) {
        LocalDateTime sinceTime = LocalDateTime.parse(since);
        return ResponseEntity.ok(ApiResponse.ok(
                messageService.getMessagesSince(user.getId(), contactId, sinceTime)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MessageResponse>> send(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody SendMessageRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(
                messageService.sendMessage(user.getId(), req)));
    }

    @PutMapping("/{contactId}/read")
    public ResponseEntity<ApiResponse<?>> markRead(
            @AuthenticationPrincipal User user,
            @PathVariable Long contactId) {
        messageService.markAsRead(user.getId(), contactId);
        return ResponseEntity.ok(ApiResponse.ok("ok", null));
    }
}
