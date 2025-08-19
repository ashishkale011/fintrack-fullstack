package com.fintrack.fintrackbackend.controller;

import com.fintrack.fintrackbackend.entity.Expense;
import com.fintrack.fintrackbackend.entity.User;
import com.fintrack.fintrackbackend.service.ExpenseService;
import com.fintrack.fintrackbackend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @Autowired
    private UserService userService;

    // ✅ NEW: Add a new expense for the authenticated user (recommended for JWT)
    @PostMapping
    public ResponseEntity<?> addExpense(@RequestBody Expense expense, Principal principal) {
        String username = principal.getName();
        Optional<User> user = userService.findByUsername(username);
        if (user.isPresent()) {
            expense.setUser(user.get());
            Expense savedExpense = expenseService.saveExpense(expense);
            return ResponseEntity.ok(savedExpense);
        }
        return ResponseEntity.status(404).body("User not found");
    }

    // (Optional) Add a new expense for a specific user (not recommended for JWT, but kept for compatibility)
    @PostMapping("/user/{username}")
    public ResponseEntity<?> addExpenseForUser(@PathVariable String username, @RequestBody Expense expense) {
        Optional<User> user = userService.findByUsername(username);
        if (user.isPresent()) {
            expense.setUser(user.get());
            Expense savedExpense = expenseService.saveExpense(expense);
            return ResponseEntity.ok(savedExpense);
        }
        return ResponseEntity.status(404).body("User not found");
    }

    // Update an existing expense
    @PutMapping("/{id}")
    public ResponseEntity<?> updateExpense(@PathVariable Long id, @RequestBody Expense expense) {
        try {
            Expense updated = expenseService.updateExpense(id, expense);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("Expense not found");
        }
    }

    // Get all expenses for a user
    @GetMapping("/user/{username}")
    public List<Expense> getExpensesByUser(@PathVariable String username) {
        Optional<User> user = userService.findByUsername(username);
        return user.map(expenseService::getExpensesByUser).orElse(List.of());
    }

    // Get expenses for a user in a date range
    @GetMapping("/user/{username}/range")
    public List<Expense> getExpensesByUserAndDateRange(
            @PathVariable String username,
            @RequestParam String start,
            @RequestParam String end) {
        Optional<User> user = userService.findByUsername(username);
        if (user.isPresent()) {
            LocalDate startDate = LocalDate.parse(start);
            LocalDate endDate = LocalDate.parse(end);
            return expenseService.getExpensesByUserAndDateRange(user.get(), startDate, endDate);
        }
        return List.of();
    }

    // Delete an expense by ID
    @DeleteMapping("/{id}")
    public void deleteExpense(@PathVariable Long id) {
        expenseService.deleteExpense(id);
    }
}