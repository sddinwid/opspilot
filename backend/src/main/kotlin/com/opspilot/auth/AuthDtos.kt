package com.opspilot.auth

import com.opspilot.user.UserResponse
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class RegisterRequest(
    @field:NotBlank
    val firstName: String,
    @field:NotBlank
    val lastName: String,
    @field:Email
    @field:NotBlank
    val email: String,
    @field:Size(min = 8, max = 120)
    val password: String,
)

data class LoginRequest(
    @field:Email
    @field:NotBlank
    val email: String,
    @field:NotBlank
    val password: String,
)

data class AuthResponse(
    val token: String,
    val user: UserResponse,
)
