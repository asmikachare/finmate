package com.finmate.service;

import com.finmate.model.Goal;
import com.finmate.repository.GoalRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoalService {

    private final GoalRepository repo;

    public GoalService(GoalRepository repo) {
        this.repo = repo;
    }

    public List<Goal> getAll() {
        return repo.findAll();
    }

    public Goal create(Goal goal) {
        return repo.save(goal);
    }

    public Goal contribute(Long id, double amount) {
        Goal goal = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Goal not found: " + id));
        goal.setCurrentAmount(Math.min(goal.getTargetAmount(), goal.getCurrentAmount() + amount));
        return repo.save(goal);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}
