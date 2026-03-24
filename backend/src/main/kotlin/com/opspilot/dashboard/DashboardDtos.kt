package com.opspilot.dashboard

import com.opspilot.ticket.TicketResponse

data class DashboardSummaryResponse(
    val totalTickets: Long,
    val ticketsByStatus: Map<String, Long>,
    val recentTickets: List<TicketResponse>,
)
