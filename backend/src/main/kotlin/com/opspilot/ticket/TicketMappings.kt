package com.opspilot.ticket

import com.opspilot.user.UserEntity

fun UserEntity.toTicketUserSummary(): TicketUserSummary =
    TicketUserSummary(
        id = id,
        firstName = firstName,
        lastName = lastName,
        email = email,
    )
