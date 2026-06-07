package com.finmate.controller;

import com.finmate.service.InvestmentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/invest")
public class InvestmentController {

    private final InvestmentService service;

    public InvestmentController(InvestmentService service) {
        this.service = service;
    }

    @PostMapping("/projection")
    public List<Map<String, Object>> projection(@RequestBody Map<String, Object> body) {
        double principal            = toDouble(body.get("principal"));
        double monthlyContribution  = toDouble(body.get("monthlyContribution"));
        double annualRate           = toDouble(body.get("annualRate"));
        int    years                = ((Number) body.get("years")).intValue();
        return service.calculateProjection(principal, monthlyContribution, annualRate, years);
    }

    private double toDouble(Object o) {
        if (o instanceof Number n) return n.doubleValue();
        return 0.0;
    }
}
