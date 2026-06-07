package com.finmate.service;

import com.finmate.model.Category;
import com.finmate.model.Transaction;
import com.finmate.model.TransactionType;
import com.finmate.model.UserSettings;
import com.finmate.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class TransactionService {

    private final TransactionRepository repo;
    private final SettingsService settingsService;

    public TransactionService(TransactionRepository repo, SettingsService settingsService) {
        this.repo = repo;
        this.settingsService = settingsService;
    }

    public List<Transaction> getAll() {
        return repo.findAll();
    }

    public Transaction create(Transaction t) {
        if (t.getDate() == null) t.setDate(LocalDate.now());
        return repo.save(t);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    public Map<String, Object> getSummary() {
        double needsSpent  = repo.sumByCategoryAndType(Category.NEEDS,   TransactionType.EXPENSE);
        double wantsSpent  = repo.sumByCategoryAndType(Category.WANTS,   TransactionType.EXPENSE);
        double savingsSpent = repo.sumByCategoryAndType(Category.SAVINGS, TransactionType.EXPENSE);
        double totalSpent  = needsSpent + wantsSpent + savingsSpent;

        UserSettings settings = settingsService.get();
        double remaining = settings.getWeeklyIncome() - totalSpent;

        // Days left in budget week (from budgetStartDay to now)
        int daysLeft = daysRemainingInWeek(settings.getBudgetStartDay());
        double safeToSpendToday = daysLeft > 0 ? Math.max(0, remaining / daysLeft) : 0;

        return Map.of(
            "needs", needsSpent,
            "wants", wantsSpent,
            "savings", savingsSpent,
            "totalSpent", totalSpent,
            "remaining", remaining,
            "safeToSpendToday", safeToSpendToday
        );
    }

    private int daysRemainingInWeek(int budgetStartDay) {
        LocalDate today = LocalDate.now();
        int todayDow = today.getDayOfWeek().getValue(); // 1=Mon, 7=Sun
        int daysElapsed = (todayDow - budgetStartDay + 7) % 7;
        return 7 - daysElapsed;
    }
}
