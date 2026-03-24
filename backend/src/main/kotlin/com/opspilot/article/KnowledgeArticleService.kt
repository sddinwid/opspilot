package com.opspilot.article

import com.opspilot.auth.AuthService
import com.opspilot.user.UserService
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException

@Service
@Transactional(readOnly = true)
class KnowledgeArticleService(
    private val repository: KnowledgeArticleRepository,
    private val authService: AuthService,
    private val userService: UserService,
) {
    fun list(): List<KnowledgeArticleResponse> = repository.findAll().map { it.toResponse() }

    fun get(id: Long): KnowledgeArticleResponse = findEntity(id).toResponse()

    @Transactional
    fun create(request: KnowledgeArticleRequest): KnowledgeArticleResponse {
        val currentUser = userService.getById(authService.currentUserId())
        val article =
            repository.save(
                KnowledgeArticleEntity(
                    title = request.title.trim(),
                    content = request.content.trim(),
                    published = request.published,
                    createdBy = currentUser,
                ),
            )
        return article.toResponse()
    }

    @Transactional
    fun update(id: Long, request: KnowledgeArticleRequest): KnowledgeArticleResponse {
        val article = findEntity(id)
        article.title = request.title.trim()
        article.content = request.content.trim()
        article.published = request.published
        return article.toResponse()
    }

    private fun findEntity(id: Long): KnowledgeArticleEntity =
        repository.findById(id).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "Article not found")
        }
}
