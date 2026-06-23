package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.request.AddContactRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.ContactListResponse;
import com.nanjing.tourism.dto.response.ContactListResponse.ContactItem;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.service.ContactService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class ContactController {

    private final ContactService contactService;

    @GetMapping
    public ResponseEntity<ApiResponse<ContactListResponse>> list(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok(contactService.getContacts(user.getId())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ContactItem>> add(
            @AuthenticationPrincipal User user,
            @RequestBody AddContactRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(
                contactService.addContact(user.getId(), req.getContactId())));
    }

    @DeleteMapping("/{contactId}")
    public ResponseEntity<ApiResponse<?>> remove(
            @AuthenticationPrincipal User user,
            @PathVariable Long contactId) {
        contactService.removeContact(user.getId(), contactId);
        return ResponseEntity.ok(ApiResponse.ok("已删除", null));
    }
}
