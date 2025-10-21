package com.example.backend.repository;

import com.example.backend.model.Telegraph;
import com.example.backend.model.TelegraphId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * JdbcTemplate → JPA 리포지토리 전환
 * - 복합키: TelegraphId
 * - 최근 N개: findAllByOrderById_SaveTimeDesc(Pageable)
 */
public interface TelegraphRepository extends JpaRepository<Telegraph, TelegraphId> {
    List<Telegraph> findAllByOrderById_SaveTimeDesc(Pageable pageable);
}