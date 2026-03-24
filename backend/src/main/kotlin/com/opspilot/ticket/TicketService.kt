package com.opspilot.ticket

import com.opspilot.auth.AuthService
import com.opspilot.customer.CustomerService
import com.opspilot.user.UserService
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException

@Service
@Transactional(readOnly = true)
class TicketService(
    private val ticketRepository: TicketRepository,
    private val ticketNoteRepository: TicketNoteRepository,
    private val customerService: CustomerService,
    private val userService: UserService,
    private val authService: AuthService,
) {
    fun list(): List<TicketResponse> = ticketRepository.findAll().map { it.toSummaryResponse() }

    fun get(id: Long): TicketResponse {
        val ticket = findEntity(id)
        val notes = ticketNoteRepository.findByTicketIdOrderByCreatedAtAsc(id)
        return ticket.toDetailResponse(notes)
    }

    @Transactional
    fun create(request: TicketRequest): TicketResponse {
        val currentUser = userService.getById(authService.currentUserId())
        val customer = customerService.findEntity(request.customerId ?: throw badRequest("Customer is required"))
        val assignee = request.assigneeUserId?.let { userService.getById(it) }
        val ticket =
            ticketRepository.save(
                TicketEntity(
                    title = request.title.trim(),
                    description = request.description.trim(),
                    status = request.status ?: TicketStatus.OPEN,
                    priority = request.priority ?: TicketPriority.MEDIUM,
                    customer = customer,
                    assignee = assignee,
                    createdBy = currentUser,
                ),
            )
        return ticket.toSummaryResponse()
    }

    @Transactional
    fun update(id: Long, request: TicketRequest): TicketResponse {
        val ticket = findEntity(id)
        val customer = customerService.findEntity(request.customerId ?: throw badRequest("Customer is required"))
        val assignee = request.assigneeUserId?.let { userService.getById(it) }

        ticket.title = request.title.trim()
        ticket.description = request.description.trim()
        ticket.customer = customer
        ticket.assignee = assignee
        ticket.status = request.status ?: ticket.status
        ticket.priority = request.priority ?: ticket.priority

        val notes = ticketNoteRepository.findByTicketIdOrderByCreatedAtAsc(id)
        return ticket.toDetailResponse(notes)
    }

    @Transactional
    fun addNote(ticketId: Long, request: AddTicketNoteRequest): TicketNoteResponse {
        val ticket = findEntity(ticketId)
        val author = userService.getById(authService.currentUserId())
        val note =
            ticketNoteRepository.save(
                TicketNoteEntity(
                    content = request.content.trim(),
                    ticket = ticket,
                    author = author,
                ),
            )

        return TicketNoteResponse(
            id = note.id,
            content = note.content,
            author = author.toTicketUserSummary(),
            createdAt = note.createdAt.toString(),
        )
    }

    fun countAll(): Long = ticketRepository.count()

    fun countByStatus(): Map<String, Long> =
        ticketRepository.countByStatus().associate { it.getStatus().name to it.getCount() }

    fun recent(limit: Int = 5): List<TicketResponse> =
        ticketRepository.findAll()
            .sortedByDescending { it.createdAt }
            .take(limit)
            .map { it.toSummaryResponse() }

    fun findEntity(id: Long): TicketEntity =
        ticketRepository.findById(id).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found")
        }

    private fun badRequest(message: String): ResponseStatusException =
        ResponseStatusException(HttpStatus.BAD_REQUEST, message)
}
