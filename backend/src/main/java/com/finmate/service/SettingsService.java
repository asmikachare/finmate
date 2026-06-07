package com.finmate.service;

import com.finmate.model.UserSettings;
import com.finmate.repository.UserSettingsRepository;
import org.springframework.stereotype.Service;

@Service
public class SettingsService {

    private final UserSettingsRepository repo;

    public SettingsService(UserSettingsRepository repo) {
        this.repo = repo;
    }

    public UserSettings get() {
        return repo.findById(1L).orElseGet(() -> repo.save(new UserSettings()));
    }

    public UserSettings update(double weeklyIncome, int budgetStartDay) {
        UserSettings s = get();
        s.setWeeklyIncome(weeklyIncome);
        s.setBudgetStartDay(budgetStartDay);
        return repo.save(s);
    }
}
