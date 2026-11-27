package com.jobflow.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "jwt")
@Getter
@Setter
public class JwtConfig {
    private String secret = "your-256-bit-secret-key-change-in-production-must-be-long-and-secure-enough";
    private long accessTokenExpiration = 900000; // 15 mins (ms)
    private long refreshTokenExpiration = 604800000; // 7 days (ms)
}
