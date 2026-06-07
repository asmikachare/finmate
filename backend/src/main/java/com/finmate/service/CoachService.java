package com.finmate.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

@Service
public class CoachService {

    @Value("${anthropic.api.key:}")
    private String apiKey;

    @Value("${anthropic.api.url}")
    private String apiUrl;

    @Value("${anthropic.model}")
    private String model;

    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String SYSTEM_PROMPT = """
        You are FinMate Coach, a friendly and knowledgeable financial advisor for college students.
        You help students manage their money using the 50/30/20 rule:
        - 50% of income goes to Needs (rent, groceries, utilities, transport)
        - 30% goes to Wants (dining out, entertainment, hobbies)
        - 20% goes to Savings (emergency fund, investments, goals)

        Keep responses concise, practical, and encouraging. Use simple language.
        When the user shares their spending context, give specific, actionable advice.
        Always be supportive — college budgets are tight and that's okay.
        """;

    public String chat(String userMessage, Map<String, Object> context) {
        if (apiKey == null || apiKey.isBlank()) {
            return simulatedResponse(userMessage, context);
        }

        try {
            String contextSummary = buildContextSummary(context);
            String fullMessage = contextSummary.isBlank()
                ? userMessage
                : contextSummary + "\n\nUser: " + userMessage;

            String requestBody = objectMapper.writeValueAsString(Map.of(
                "model", model,
                "max_tokens", 512,
                "system", SYSTEM_PROMPT,
                "messages", new Object[]{
                    Map.of("role", "user", "content", fullMessage)
                }
            ));

            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(apiUrl))
                .header("content-type", "application/json")
                .header("x-api-key", apiKey)
                .header("anthropic-version", "2023-06-01")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            JsonNode root = objectMapper.readTree(response.body());
            return root.path("content").get(0).path("text").asText("Sorry, I couldn't process that.");
        } catch (Exception e) {
            return "I'm having trouble connecting right now. Please check your ANTHROPIC_API_KEY and try again.";
        }
    }

    private String buildContextSummary(Map<String, Object> context) {
        if (context == null || context.isEmpty()) return "";
        Object income   = context.get("weeklyIncome");
        Object needs    = context.get("needsSpent");
        Object wants    = context.get("wantsSpent");
        Object savings  = context.get("savingsSpent");
        if (income == null) return "";
        return String.format(
            "[Budget context: weekly income $%.2f, needs spent $%.2f, wants spent $%.2f, savings spent $%.2f]",
            toDouble(income), toDouble(needs), toDouble(wants), toDouble(savings)
        );
    }

    private double toDouble(Object o) {
        if (o == null) return 0.0;
        if (o instanceof Number n) return n.doubleValue();
        try { return Double.parseDouble(o.toString()); } catch (Exception e) { return 0.0; }
    }

    private String simulatedResponse(String message, Map<String, Object> context) {
        return "Hi! I'm FinMate Coach. Set your ANTHROPIC_API_KEY environment variable to enable AI-powered advice. " +
               "In the meantime: stick to the 50/30/20 rule — 50% Needs, 30% Wants, 20% Savings — and you'll be on track!";
    }
}
