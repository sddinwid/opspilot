package com.opspilot.article

import jakarta.validation.constraints.NotBlank

data class KnowledgeArticleRequest(
    @field:NotBlank
    val title: String,
    @field:NotBlank
    val content: String,
    val published: Boolean = true,
)

data class KnowledgeArticleResponse(
    val id: Long,
    val title: String,
    val content: String,
    val published: Boolean,
    val createdByUserId: Long?,
    val createdAt: String,
    val updatedAt: String,
)

fun KnowledgeArticleEntity.toResponse(): KnowledgeArticleResponse =
    KnowledgeArticleResponse(
        id = id,
        title = title,
        content = content,
        published = published,
        createdByUserId = createdBy?.id,
        createdAt = createdAt.toString(),
        updatedAt = updatedAt.toString(),
    )
