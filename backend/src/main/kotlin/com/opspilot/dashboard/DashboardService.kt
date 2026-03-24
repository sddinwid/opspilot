package com.opspilot.dashboard

import com.opspilot.ticket.TicketService
import org.springframework.stereotype.Service

@Service
class DashboardService(
    private val ticketService: TicketService,
) {
    fun summary(): DashboardSummaryResponse =
        DashboardSummaryResponse(
            totalTickets = ticketService.countAll(),
            ticketsByStatus = ticketService.countByStatus(),
            recentTickets = ticketService.recent(8),
        )
}
