package com.opspilot.ticket

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query

interface TicketRepository : JpaRepository<TicketEntity, Long> {
    @Query("select t.status as status, count(t) as count from TicketEntity t group by t.status")
    fun countByStatus(): List<TicketStatusCountProjection>
}

interface TicketStatusCountProjection {
    fun getStatus(): TicketStatus
    fun getCount(): Long
}
