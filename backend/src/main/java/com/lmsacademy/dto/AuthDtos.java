package com.lmsacademy.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            String phone,
            String educationLevel
    ) {}

    public record AuthResponse(
            String token,
            String tokenType,
            Long userId,
            String fullName,
            String email,
            String role,
            Long profileId,
            String enrollmentNumber,
            String department
    ) {}

    public record UserProfileResponse(
            Long userId,
            String fullName,
            String email,
            String role,
            String phone,
            boolean active,
            Long profileId,
            String enrollmentNumber,
            String educationLevel,
            String department,
            String designation,
            String expertise
    ) {}
}
