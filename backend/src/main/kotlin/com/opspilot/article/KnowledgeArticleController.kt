package com.opspilot.article

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/articles")
class KnowledgeArticleController(
    private val service: KnowledgeArticleService,
) {
    @GetMapping
    fun list(): List<KnowledgeArticleResponse> = service.list()

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@Valid @RequestBody request: KnowledgeArticleRequest): KnowledgeArticleResponse = service.create(request)

    @GetMapping("/{id}")
    fun get(@PathVariable id: Long): KnowledgeArticleResponse = service.get(id)

    @PutMapping("/{id}")
    fun update(@PathVariable id: Long, @Valid @RequestBody request: KnowledgeArticleRequest): KnowledgeArticleResponse =
        service.update(id, request)
}
