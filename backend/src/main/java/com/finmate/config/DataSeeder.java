package com.finmate.config;

import com.finmate.model.*;
import com.finmate.repository.*;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataSeeder implements ApplicationRunner {

    private final TransactionRepository transactionRepo;
    private final GoalRepository goalRepo;
    private final UserSettingsRepository settingsRepo;

    public DataSeeder(TransactionRepository transactionRepo,
                      GoalRepository goalRepo,
                      UserSettingsRepository settingsRepo) {
        this.transactionRepo = transactionRepo;
        this.goalRepo = goalRepo;
        this.settingsRepo = settingsRepo;
    }

    @Override
    public void run(ApplicationArguments args) {
        // Default settings
        if (settingsRepo.count() == 0) {
            UserSettings settings = new UserSettings();
            settings.setWeeklyIncome(500.0);
            settings.setBudgetStartDay(1);
            settingsRepo.save(settings);
        }

        // Seed transactions
        if (transactionRepo.count() == 0) {
            LocalDate today = LocalDate.now();
            transactionRepo.save(new Transaction(45.00, Category.NEEDS,   "Grocery run",        today.minusDays(1), TransactionType.EXPENSE));
            transactionRepo.save(new Transaction(12.50, Category.WANTS,   "Spotify + Netflix",  today.minusDays(2), TransactionType.EXPENSE));
            transactionRepo.save(new Transaction(28.00, Category.NEEDS,   "Bus pass",            today.minusDays(3), TransactionType.EXPENSE));
            transactionRepo.save(new Transaction(35.00, Category.WANTS,   "Dinner with friends", today.minusDays(3), TransactionType.EXPENSE));
            transactionRepo.save(new Transaction(50.00, Category.SAVINGS, "Emergency fund",      today.minusDays(4), TransactionType.EXPENSE));
            transactionRepo.save(new Transaction(18.75, Category.NEEDS,   "Pharmacy",            today.minusDays(4), TransactionType.EXPENSE));
            transactionRepo.save(new Transaction(22.00, Category.WANTS,   "Coffee shop study",   today.minusDays(5), TransactionType.EXPENSE));
            transactionRepo.save(new Transaction(15.00, Category.SAVINGS, "Vacation jar",        today.minusDays(6), TransactionType.EXPENSE));
            transactionRepo.save(new Transaction(500.0, Category.NEEDS,   "Weekly income",       today.minusDays(6), TransactionType.INCOME));
        }

        // Seed sample goal
        if (goalRepo.count() == 0) {
            goalRepo.save(new Goal("New Laptop", 1200.00, 340.00, "💻", today().plusMonths(6)));
            goalRepo.save(new Goal("Spring Break Trip", 600.00, 120.00, "✈️", today().plusMonths(3)));
        }
    }

    private LocalDate today() {
        return LocalDate.now();
    }
}
