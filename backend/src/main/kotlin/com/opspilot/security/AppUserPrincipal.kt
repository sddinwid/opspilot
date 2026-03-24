package com.opspilot.security

import com.opspilot.user.UserEntity
import org.springframework.security.core.GrantedAuthority
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.core.userdetails.UserDetails

class AppUserPrincipal(
    val id: Long,
    private val email: String,
    private val passwordHash: String,
    private val active: Boolean,
    private val roleName: String,
) : UserDetails {
    override fun getAuthorities(): Collection<GrantedAuthority> =
        listOf(SimpleGrantedAuthority("ROLE_$roleName"))

    override fun getPassword(): String = passwordHash
    override fun getUsername(): String = email
    override fun isEnabled(): Boolean = active
    override fun isAccountNonExpired(): Boolean = true
    override fun isAccountNonLocked(): Boolean = true
    override fun isCredentialsNonExpired(): Boolean = true

    companion object {
        fun fromUser(user: UserEntity): AppUserPrincipal =
            AppUserPrincipal(
                id = user.id,
                email = user.email,
                passwordHash = user.passwordHash,
                active = user.active,
                roleName = user.role.name,
            )
    }
}
