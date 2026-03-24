package com.opspilot.customer

import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException

@Service
class CustomerService(
    private val customerRepository: CustomerRepository,
) {
    fun list(): List<CustomerResponse> = customerRepository.findAll().map { it.toResponse() }

    fun get(id: Long): CustomerResponse = findEntity(id).toResponse()

    @Transactional
    fun create(request: CustomerRequest): CustomerResponse {
        val customer =
            customerRepository.save(
                CustomerEntity(
                    name = request.name.trim(),
                    email = request.email.trim().lowercase(),
                    phone = request.phone?.trim()?.ifBlank { null },
                    company = request.company?.trim()?.ifBlank { null },
                ),
            )
        return customer.toResponse()
    }

    @Transactional
    fun update(id: Long, request: CustomerRequest): CustomerResponse {
        val customer = findEntity(id)
        customer.name = request.name.trim()
        customer.email = request.email.trim().lowercase()
        customer.phone = request.phone?.trim()?.ifBlank { null }
        customer.company = request.company?.trim()?.ifBlank { null }
        return customer.toResponse()
    }

    fun findEntity(id: Long): CustomerEntity =
        customerRepository.findById(id).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found")
        }
}
