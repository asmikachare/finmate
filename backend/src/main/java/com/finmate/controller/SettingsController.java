package com.finmate.controller;

import com.finmate.model.UserSettings;
import com.finmate.service.SettingsService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService service;

    public SettingsController(SettingsService service) {
        this.service = service;
    }

    @GetMapping
    public UserSettings get() {
        return service.get();
    }

    @PutMapping
    public UserSettings update(@RequestBody Map<String, Object> body) {
        double weeklyIncome  = ((Number) body.get("weeklyIncome")).doubleValue();
        int budgetStartDay   = ((Number) body.get("budgetStartDay")).intValue();
        return service.update(weeklyIncome, budgetStartDay);
    }
}
