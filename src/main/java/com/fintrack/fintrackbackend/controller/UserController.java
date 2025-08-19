package com.fintrack.fintrackbackend.controller;

import com.fintrack.fintrackbackend.entity.User;
import com.fintrack.fintrackbackend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    // Get user details by username (used for dashboard greeting)
    @GetMapping("/{username}")
    public Optional<User> getUserByUsername(@PathVariable String username) {
        return userService.findByUsername(username);
    }

    // Create a new user (not used in registration, but kept for completeness)
    @PostMapping
    public User createUser(@RequestBody User user) {
        return userService.saveUser(user);
    }

    // Set monthly budget for a user
    @PutMapping("/{username}/budget")
    public ResponseEntity<?> setBudget(@PathVariable String username, @RequestBody Map<String, Double> body) {
        Optional<User> userOpt = userService.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setMonthlyBudget(body.getOrDefault("monthlyBudget", 0.0));
            userService.saveUser(user);
            return ResponseEntity.ok("Budget updated");
        }
        return ResponseEntity.status(404).body("User not found");
    }

    // Get monthly budget and alert if expenses > 80%
    @GetMapping("/{username}/budget-status")
    public ResponseEntity<?> getBudgetStatus(@PathVariable String username) {
        Optional<User> userOpt = userService.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            double budget = user.getMonthlyBudget();
            // Calculate total expenses for this month
            LocalDate start = LocalDate.now().withDayOfMonth(1);
            LocalDate end = LocalDate.now();
            double total = userService.getTotalExpensesForUserAndMonth(user, start, end);
            boolean alert = (budget > 0) && (total >= 0.8 * budget);
            return ResponseEntity.ok(Map.of(
                    "monthlyBudget", budget,
                    "totalThisMonth", total,
                    "alert", alert
            ));
        }
        return ResponseEntity.status(404).body("User not found");
    }
}