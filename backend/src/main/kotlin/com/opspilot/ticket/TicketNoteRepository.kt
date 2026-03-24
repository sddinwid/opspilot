package com.opspilot.ticket

import org.springframework.data.jpa.repository.JpaRepository

interface TicketNoteRepository : JpaRepository<TicketNoteEntity, Long> {
    fun findByTicketIdOrderByCreatedAtAsc(ticketId: Long): List<TicketNoteEntity>
}
