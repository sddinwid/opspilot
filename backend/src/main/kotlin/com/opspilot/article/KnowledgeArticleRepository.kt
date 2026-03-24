package com.opspilot.article

import org.springframework.data.jpa.repository.JpaRepository

interface KnowledgeArticleRepository : JpaRepository<KnowledgeArticleEntity, Long>
