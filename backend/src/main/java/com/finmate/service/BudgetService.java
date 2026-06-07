package com.finmate.service;

import com.finmate.model.Category;
import com.finmate.model.TransactionType;
import com.finmate.model.UserSettings;
import com.finmate.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class BudgetService {

    private final TransactionRepository transactionRepo;
    private final SettingsService settingsService;

    public BudgetService(TransactionRepository transactionRepo, SettingsService settingsService) {
        this.transactionRepo = transactionRepo;
        this.settingsService = settingsService;
    }

    public Map<String, Object> getBreakdown() {
        UserSettings settings = settingsService.get();
        double income = settings.getWeeklyIncome();

        double needsTarget   = income * 0.50;
        double wantsTarget   = income * 0.30;
        double savingsTarget = income * 0.20;

        double needsSpent   = transactionRepo.sumByCategoryAndType(Category.NEEDS,   TransactionType.EXPENSE);
        double wantsSpent   = transactionRepo.sumByCategoryAndType(Category.WANTS,   TransactionType.EXPENSE);
        double savingsSpent = transactionRepo.sumByCategoryAndType(Category.SAVINGS, TransactionType.EXPENSE);

        double needsPercent   = needsTarget   > 0 ? Math.min(100, (needsSpent   / needsTarget)   * 100) : 0;
        double wantsPercent   = wantsTarget   > 0 ? Math.min(100, (wantsSpent   / wantsTarget)   * 100) : 0;
        double savingsPercent = savingsTarget > 0 ? Math.min(100, (savingsSpent / savingsTarget) * 100) : 0;

        return Map.of(
            "needsTarget",    needsTarget,
            "wantsTarget",    wantsTarget,
            "savingsTarget",  savingsTarget,
            "needsSpent",     needsSpent,
            "wantsSpent",     wantsSpent,
            "savingsSpent",   savingsSpent,
            "needsPercent",   needsPercent,
            "wantsPercent",   wantsPercent,
            "savingsPercent", savingsPercent
        );
    }
}
