package com.opspilot.security

import io.jsonwebtoken.Claims
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.io.Decoders
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.util.Date
import javax.crypto.SecretKey

@Service
class JwtService(
    @Value("\${app.jwt.secret}") private val jwtSecret: String,
    @Value("\${app.jwt.expiration-ms}") private val expirationMs: Long,
) {
    private fun signingKey(): SecretKey {
        val keyBytes =
            if (jwtSecret.matches(Regex("^[A-Za-z0-9+/=]+$")) && jwtSecret.length >= 44) {
                runCatching { Decoders.BASE64.decode(jwtSecret) }.getOrElse { jwtSecret.toByteArray() }
            } else {
                jwtSecret.toByteArray()
            }
        return Keys.hmacShaKeyFor(keyBytes)
    }

    fun generateToken(user: AppUserPrincipal): String {
        val now = Date()
        val expiry = Date(now.time + expirationMs)
        return Jwts.builder()
            .subject(user.username)
            .claim("uid", user.id)
            .issuedAt(now)
            .expiration(expiry)
            .signWith(signingKey())
            .compact()
    }

    fun extractUsername(token: String): String? = extractClaims(token).subject

    fun isTokenValid(token: String, user: AppUserPrincipal): Boolean {
        val claims = extractClaims(token)
        return claims.subject == user.username && claims.expiration.after(Date())
    }

    private fun extractClaims(token: String): Claims =
        Jwts.parser().verifyWith(signingKey()).build()
            .parseSignedClaims(token)
            .payload
}
