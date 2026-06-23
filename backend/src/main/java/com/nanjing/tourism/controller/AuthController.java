package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.request.LoginRequest;
import com.nanjing.tourism.dto.request.RegisterRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.AuthResponse;
import com.nanjing.tourism.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("注册成功", authService.register(req)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("登录成功", authService.login(req)));
    }
}
