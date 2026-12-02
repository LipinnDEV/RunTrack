package com.runtrack.controller;

import com.runtrack.dto.GoalRequest;
import com.runtrack.dto.GoalResponse;
import com.runtrack.entity.GoalType;
import com.runtrack.service.GoalService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @GetMapping
    public List<GoalResponse> list() {
        return goalService.list();
    }

    @PutMapping("/{type}")
    public GoalResponse upsert(@PathVariable GoalType type, @Valid @RequestBody GoalRequest request) {
        return goalService.upsert(type, request);
    }

    @DeleteMapping("/{type}")
    public ResponseEntity<Void> delete(@PathVariable GoalType type) {
        goalService.delete(type);
        return ResponseEntity.noContent().build();
    }
}
