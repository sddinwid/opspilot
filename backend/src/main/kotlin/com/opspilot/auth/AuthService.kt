package com.opspilot.auth

import com.opspilot.security.AppUserPrincipal
import com.opspilot.security.JwtService
import com.opspilot.user.UserEntity
import com.opspilot.user.UserRepository
import com.opspilot.user.UserRole
import com.opspilot.user.toUserResponse
import org.springframework.http.HttpStatus
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException

@Service
class AuthService(
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder,
    private val authenticationManager: AuthenticationManager,
    private val jwtService: JwtService,
) {
    @Transactional
    fun register(request: RegisterRequest): AuthResponse {
        if (userRepository.existsByEmail(request.email.lowercase())) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "Email already registered")
        }

        val user =
            userRepository.save(
                UserEntity(
                    firstName = request.firstName.trim(),
                    lastName = request.lastName.trim(),
                    email = request.email.trim().lowercase(),
                    passwordHash = passwordEncoder.encode(request.password),
                    role = if (userRepository.count() == 0L) UserRole.ADMIN else UserRole.AGENT,
                    active = true,
                ),
            )
        val principal = AppUserPrincipal.fromUser(user)
        return AuthResponse(token = jwtService.generateToken(principal), user = user.toUserResponse())
    }

    fun login(request: LoginRequest): AuthResponse {
        val email = request.email.trim().lowercase()
        val authResult =
            authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken(email, request.password),
            )
        val principal = authResult.principal as AppUserPrincipal
        val user =
            userRepository.findById(principal.id).orElseThrow {
                ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials")
            }
        return AuthResponse(token = jwtService.generateToken(principal), user = user.toUserResponse())
    }

    fun currentUserId(): Long {
        val principal = SecurityContextHolder.getContext().authentication?.principal as? AppUserPrincipal
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized")
        return principal.id
    }
}
