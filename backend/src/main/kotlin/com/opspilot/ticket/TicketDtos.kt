package com.opspilot.ticket

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size

data class TicketRequest(
    @field:NotBlank
    val title: String,
    @field:NotBlank
    val description: String,
    @field:NotNull
    val customerId: Long?,
    val assigneeUserId: Long?,
    @field:NotNull
    val status: TicketStatus?,
    @field:NotNull
    val priority: TicketPriority?,
)

data class AddTicketNoteRequest(
    @field:NotBlank
    @field:Size(max = 2000)
    val content: String,
)

data class TicketNoteResponse(
    val id: Long,
    val content: String,
    val author: TicketUserSummary,
    val createdAt: String,
)

data class TicketUserSummary(
    val id: Long,
    val firstName: String,
    val lastName: String,
    val email: String,
)

data class TicketCustomerSummary(
    val id: Long,
    val name: String,
    val email: String,
)

data class TicketResponse(
    val id: Long,
    val title: String,
    val description: String,
    val status: TicketStatus,
    val priority: TicketPriority,
    val customer: TicketCustomerSummary,
    val assignee: TicketUserSummary?,
    val createdBy: TicketUserSummary,
    val createdAt: String,
    val updatedAt: String,
    val notes: List<TicketNoteResponse> = emptyList(),
)

fun TicketEntity.toSummaryResponse(): TicketResponse =
    TicketResponse(
        id = id,
        title = title,
        description = description,
        status = status,
        priority = priority,
        customer =
            TicketCustomerSummary(
                id = customer.id,
                name = customer.name,
                email = customer.email,
            ),
        assignee = assignee?.toTicketUserSummary(),
        createdBy = createdBy.toTicketUserSummary(),
        createdAt = createdAt.toString(),
        updatedAt = updatedAt.toString(),
    )

fun TicketEntity.toDetailResponse(notes: List<TicketNoteEntity>): TicketResponse =
    toSummaryResponse().copy(
        notes =
            notes.map {
                TicketNoteResponse(
                    id = it.id,
                    content = it.content,
                    author = it.author.toTicketUserSummary(),
                    createdAt = it.createdAt.toString(),
                )
            },
    )
