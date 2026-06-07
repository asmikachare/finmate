package com.finmate.model;

import jakarta.persistence.*;

@Entity
@Table(name = "user_settings")
public class UserSettings {

    @Id
    private Long id = 1L;

    private double weeklyIncome;
    private int budgetStartDay; // 1=Monday ... 7=Sunday

    public UserSettings() {
        this.weeklyIncome = 500.0;
        this.budgetStartDay = 1;
    }

    public Long getId() { return id; }
    public double getWeeklyIncome() { return weeklyIncome; }
    public void setWeeklyIncome(double weeklyIncome) { this.weeklyIncome = weeklyIncome; }
    public int getBudgetStartDay() { return budgetStartDay; }
    public void setBudgetStartDay(int budgetStartDay) { this.budgetStartDay = budgetStartDay; }
}
