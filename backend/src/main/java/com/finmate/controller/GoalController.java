package com.finmate.controller;

import com.finmate.model.Goal;
import com.finmate.service.GoalService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    private final GoalService service;

    public GoalController(GoalService service) {
        this.service = service;
    }

    @GetMapping
    public List<Goal> getAll() {
        return service.getAll();
    }

    @PostMapping
    public Goal create(@RequestBody Goal goal) {
        return service.create(goal);
    }

    @PostMapping("/{id}/contribute")
    public Goal contribute(@PathVariable Long id, @RequestBody Map<String, Double> body) {
        return service.contribute(id, body.get("amount"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
