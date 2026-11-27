package com.jobflow.auth;

import com.jobflow.auth.dto.*;
import com.jobflow.auth.entity.RefreshToken;
import com.jobflow.config.JwtConfig;
import com.jobflow.exception.DuplicateEmailException;
import com.jobflow.exception.InvalidTokenException;
import com.jobflow.security.JwtTokenProvider;
import com.jobflow.security.UserPrincipal;
import com.jobflow.user.UserRepository;
import com.jobflow.user.dto.UserDto;
import com.jobflow.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final JwtConfig jwtConfig;
    private final RedisTemplate<String, String> redisTemplate;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
            throw new DuplicateEmailException("Email is already registered: " + request.getEmail());
        }

        User user = User.builder()
                .email(request.getEmail().toLowerCase().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .active(true)
                .emailVerified(false)
                .build();

        User savedUser = userRepository.save(user);

        String accessToken = tokenProvider.generateAccessToken(savedUser.getId(), savedUser.getEmail());
        String refreshTokenStr = tokenProvider.generateRefreshToken(savedUser.getId());

        saveRefreshToken(savedUser, refreshTokenStr);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenStr)
                .tokenType("Bearer")
                .user(UserDto.fromEntity(savedUser))
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().toLowerCase().trim(),
                        request.getPassword()
                )
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new InvalidTokenException("User not found"));

        String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail());
        String refreshTokenStr = tokenProvider.generateRefreshToken(user.getId());

        saveRefreshToken(user, refreshTokenStr);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenStr)
                .tokenType("Bearer")
                .user(UserDto.fromEntity(user))
                .build();
    }

    @Transactional
    public void logout(String accessToken, UUID userId) {
        if (accessToken != null && accessToken.startsWith("Bearer ")) {
            accessToken = accessToken.substring(7);
        }

        if (accessToken != null) {
            long remainingMs = tokenProvider.getRemainingExpirationMs(accessToken);
            if (remainingMs > 0) {
                try {
                    redisTemplate.opsForValue().set(
                            "blacklist:" + accessToken,
                            "revoked",
                            Duration.ofMillis(remainingMs)
                    );
                } catch (Exception e) {
                    log.warn("Failed to blacklist token in Redis: {}", e.getMessage());
                }
            }
        }

        if (userId != null) {
            userRepository.findById(userId).ifPresent(refreshTokenRepository::revokeAllUserTokens);
        }
    }

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String tokenStr = request.getRefreshToken();

        if (!tokenProvider.validateToken(tokenStr)) {
            throw new InvalidTokenException("Invalid refresh token");
        }

        RefreshToken refreshToken = refreshTokenRepository.findByToken(tokenStr)
                .orElseThrow(() -> new InvalidTokenException("Refresh token not found"));

        if (refreshToken.isRevoked() || refreshToken.isExpired()) {
            throw new InvalidTokenException("Refresh token is expired or revoked");
        }

        User user = refreshToken.getUser();
        if (!user.isActive()) {
            throw new InvalidTokenException("User account is disabled");
        }

        // Rotate token
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);

        String newAccessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail());
        String newRefreshTokenStr = tokenProvider.generateRefreshToken(user.getId());

        saveRefreshToken(user, newRefreshTokenStr);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshTokenStr)
                .tokenType("Bearer")
                .user(UserDto.fromEntity(user))
                .build();
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        userRepository.findByEmail(email).ifPresent(user -> {
            String resetToken = UUID.randomUUID().toString();
            try {
                redisTemplate.opsForValue().set(
                        "password_reset:" + resetToken,
                        user.getId().toString(),
                        Duration.ofMinutes(15)
                );
            } catch (Exception e) {
                log.warn("Redis unavailable for password reset token: {}", e.getMessage());
            }
            log.info("Password reset requested for {}. Reset token: {}", email, resetToken);
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String userIdStr = null;
        try {
            userIdStr = redisTemplate.opsForValue().get("password_reset:" + request.getToken());
        } catch (Exception e) {
            log.warn("Redis error on reset password lookup: {}", e.getMessage());
        }

        if (userIdStr == null) {
            throw new InvalidTokenException("Invalid or expired password reset token");
        }

        UUID userId = UUID.fromString(userIdStr);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new InvalidTokenException("User not found"));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        try {
            redisTemplate.delete("password_reset:" + request.getToken());
        } catch (Exception ignored) {
        }
    }

    private void saveRefreshToken(User user, String tokenStr) {
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(tokenStr)
                .expiresAt(Instant.now().plusMillis(jwtConfig.getRefreshTokenExpiration()))
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshToken);
    }
}
