package com.opspilot.admin

import com.opspilot.user.UpdateUserActiveRequest
import com.opspilot.user.UpdateUserRoleRequest
import com.opspilot.user.UserResponse
import com.opspilot.user.UserService
import jakarta.validation.Valid
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
class AdminController(
    private val userService: UserService,
) {
    @GetMapping
    fun listUsers(): List<UserResponse> = userService.listUsers()

    @PatchMapping("/{id}/role")
    fun updateRole(@PathVariable id: Long, @Valid @RequestBody request: UpdateUserRoleRequest): UserResponse =
        userService.updateRole(id, request.role)

    @PatchMapping("/{id}/active")
    fun updateActive(@PathVariable id: Long, @Valid @RequestBody request: UpdateUserActiveRequest): UserResponse =
        userService.updateActive(id, request.active)
}
