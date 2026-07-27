package com.onerule.onerule.repository;

import com.onerule.onerule.model.Score;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ScoreRepository extends JpaRepository<Score, Long> {

    Optional<Score> findByUsernameIgnoreCase(String username);

    List<Score> findTop10ByOrderByScoreDesc();

    long countByScoreGreaterThan(double score);
}