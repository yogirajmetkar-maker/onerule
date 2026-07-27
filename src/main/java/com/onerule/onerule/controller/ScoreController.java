package com.onerule.onerule.controller;

import com.onerule.onerule.model.Score;
import com.onerule.onerule.repository.ScoreRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ScoreController {

    private final ScoreRepository scoreRepository;

    public ScoreController(ScoreRepository scoreRepository) {
        this.scoreRepository = scoreRepository;
    }

    // SAVE SCORE
    @PostMapping("/scores")
    public ResponseEntity<?> saveScore(@RequestBody Score newScore) {

        String username = newScore.getUsername();
        double score = newScore.getScore();

        // -------------------------
        // VALIDATE USERNAME
        // -------------------------

        if (username == null) {
            return ResponseEntity
                    .badRequest()
                    .body("Username required");
        }

        username = username.trim();

        if (username.length() < 3 || username.length() > 15) {
            return ResponseEntity
                    .badRequest()
                    .body("Invalid username");
        }

        if (!username.matches("^[a-zA-Z0-9_]+$")) {
            return ResponseEntity
                    .badRequest()
                    .body("Invalid username");
        }


        // -------------------------
        // VALIDATE SCORE
        // -------------------------

        if (!Double.isFinite(score)) {
            return ResponseEntity
                    .badRequest()
                    .body("Invalid score");
        }

        if (score < 0.1) {
            return ResponseEntity
                    .badRequest()
                    .body("Invalid score");
        }

        // Temporary maximum for Challenge #001
        if (score > 300) {
            return ResponseEntity
                    .badRequest()
                    .body("Invalid score");
        }


        newScore.setUsername(username);
        newScore.setCreatedAt(
                java.time.LocalDateTime.now()
        );


        // -------------------------
        // PERSONAL BEST
        // -------------------------

        Score savedScore = scoreRepository
                .findByUsernameIgnoreCase(username)
                .map(existingScore -> {

                    if (score > existingScore.getScore()) {

                        existingScore.setScore(score);

                        existingScore.setCreatedAt(
                                java.time.LocalDateTime.now()
                        );

                        return scoreRepository.save(existingScore);
                    }

                    return existingScore;

                })
                .orElseGet(() ->
                        scoreRepository.save(newScore)
                );


        return ResponseEntity.ok(savedScore);
    }


    // TOP 10
    @GetMapping("/leaderboard")
    public List<Score> leaderboard() {

        return scoreRepository
                .findTop10ByOrderByScoreDesc();
    }

    @GetMapping("/rank/{username}")
    public long getRank(@PathVariable String username) {

        Score player = scoreRepository
                .findByUsernameIgnoreCase(username)
                .orElseThrow();

        long playersAbove =
                scoreRepository.countByScoreGreaterThan(
                        player.getScore()
                );

        return playersAbove + 1;
    }
}