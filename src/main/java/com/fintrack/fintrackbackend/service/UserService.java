package com.fintrack.fintrackbackend.service;

import com.fintrack.fintrackbackend.entity.User;
import com.fintrack.fintrackbackend.entity.Expense;
import com.fintrack.fintrackbackend.repository.UserRepository;
import com.fintrack.fintrackbackend.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public User saveUser(User user) {
        return userRepository.save(user);
    }

    // Helper for budget status
    public double getTotalExpensesForUserAndMonth(User user, LocalDate start, LocalDate end) {
        return expenseRepository.findByUserAndDateBetween(user, start, end)
                .stream()
                .mapToDouble(expense -> expense.getAmount() != null ? expense.getAmount() : 0.0)
                .sum();
    }
}