package com.opspilot.customer

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank

data class CustomerRequest(
    @field:NotBlank
    val name: String,
    @field:Email
    @field:NotBlank
    val email: String,
    val phone: String?,
    val company: String?,
)

data class CustomerResponse(
    val id: Long,
    val name: String,
    val email: String,
    val phone: String?,
    val company: String?,
    val createdAt: String,
    val updatedAt: String,
)

fun CustomerEntity.toResponse(): CustomerResponse =
    CustomerResponse(
        id = id,
        name = name,
        email = email,
        phone = phone,
        company = company,
        createdAt = createdAt.toString(),
        updatedAt = updatedAt.toString(),
    )
