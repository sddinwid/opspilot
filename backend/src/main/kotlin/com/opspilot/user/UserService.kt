package com.opspilot.user

import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException

@Service
@Transactional(readOnly = true)
class UserService(
    private val userRepository: UserRepository,
) {
    fun getById(id: Long): UserEntity =
        userRepository.findById(id).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }

    fun getByEmail(email: String): UserEntity? = userRepository.findByEmail(email).orElse(null)

    fun listUsers(): List<UserResponse> = userRepository.findAll().map { it.toUserResponse() }

    @Transactional
    fun updateRole(id: Long, role: UserRole): UserResponse {
        val user = getById(id)
        user.role = role
        return user.toUserResponse()
    }

    @Transactional
    fun updateActive(id: Long, active: Boolean): UserResponse {
        val user = getById(id)
        user.active = active
        return user.toUserResponse()
    }
}
