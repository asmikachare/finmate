package com.finmate.service;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class InvestmentService {

    public List<Map<String, Object>> calculateProjection(
            double principal, double monthlyContribution, double annualRate, int years) {

        List<Map<String, Object>> projections = new ArrayList<>();
        double monthlyRate = annualRate / 100.0 / 12.0;
        double value = principal;
        double totalContributions = principal;

        for (int year = 1; year <= years; year++) {
            for (int month = 0; month < 12; month++) {
                value = value * (1 + monthlyRate) + monthlyContribution;
                totalContributions += monthlyContribution;
            }
            double earnings = value - totalContributions;
            projections.add(Map.of(
                "year", year,
                "value", Math.round(value * 100.0) / 100.0,
                "contributions", Math.round(totalContributions * 100.0) / 100.0,
                "earnings", Math.round(earnings * 100.0) / 100.0
            ));
        }
        return projections;
    }
}
