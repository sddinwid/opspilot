package com.opspilot

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class OpsPilotApplication

fun main(args: Array<String>) {
    runApplication<OpsPilotApplication>(*args)
}