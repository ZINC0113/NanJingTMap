package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.request.LoginRequest;
import com.nanjing.tourism.dto.request.RegisterRequest;
import com.nanjing.tourism.dto.response.AuthResponse;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.repository.UserRepository;
import com.nanjing.tourism.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("邮箱已被注册");
        }
        if (userRepository.existsByNickname(req.getNickname())) {
            throw new IllegalArgumentException("昵称已被使用");
        }
        User user = new User(
                req.getEmail(),
                req.getNickname(),
                passwordEncoder.encode(req.getPassword())
        );
        user = userRepository.save(user);
        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getNickname(), user.getAvatar(), user.getRole().name());
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("邮箱或密码错误"));
        if (user.getStatus() == User.Status.BANNED) {
            throw new IllegalArgumentException("账号已被封禁");
        }
        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("邮箱或密码错误");
        }
        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getNickname(), user.getAvatar(), user.getRole().name());
    }
}
