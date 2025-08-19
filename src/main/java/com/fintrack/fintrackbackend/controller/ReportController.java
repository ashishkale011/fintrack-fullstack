package com.fintrack.fintrackbackend.controller;

import com.fintrack.fintrackbackend.entity.Expense;
import com.fintrack.fintrackbackend.entity.User;
import com.fintrack.fintrackbackend.repository.ExpenseRepository;
import com.fintrack.fintrackbackend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private UserService userService;

    @Autowired
    private ExpenseRepository expenseRepository;

    // Monthly total report
    @GetMapping("/monthly/{username}")
    public ResponseEntity<?> getMonthlyReport(@PathVariable String username) {
        Optional<User> userOpt = userService.findByUsername(username);
        if (userOpt.isEmpty()) return ResponseEntity.status(404).body("User not found");
        User user = userOpt.get();

        // Group by month (e.g., "2024-07")
        List<Expense> expenses = expenseRepository.findByUser(user);
        Map<String, Double> monthlyTotals = expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getDate().getYear() + "-" + String.format("%02d", e.getDate().getMonthValue()),
                        Collectors.summingDouble(Expense::getAmount)
                ));
        return ResponseEntity.ok(monthlyTotals);
    }

    // Category-wise report
    @GetMapping("/category/{username}")
    public ResponseEntity<?> getCategoryReport(@PathVariable String username) {
        Optional<User> userOpt = userService.findByUsername(username);
        if (userOpt.isEmpty()) return ResponseEntity.status(404).body("User not found");
        User user = userOpt.get();

        List<Expense> expenses = expenseRepository.findByUser(user);
        Map<String, Double> categoryTotals = expenses.stream()
                .collect(Collectors.groupingBy(
                        Expense::getCategory,
                        Collectors.summingDouble(Expense::getAmount)
                ));
        return ResponseEntity.ok(categoryTotals);
    }
}