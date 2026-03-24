package com.opspilot.user

data class UserResponse(
    val id: Long,
    val firstName: String,
    val lastName: String,
    val email: String,
    val role: UserRole,
    val active: Boolean,
)

data class UpdateUserRoleRequest(
    val role: UserRole,
)

data class UpdateUserActiveRequest(
    val active: Boolean,
)

fun UserEntity.toUserResponse(): UserResponse =
    UserResponse(
        id = id,
        firstName = firstName,
        lastName = lastName,
        email = email,
        role = role,
        active = active,
    )
