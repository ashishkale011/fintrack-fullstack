package com.fintrack.fintrackbackend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {
    private String name;      // <-- Add this line for the user's real name
    private String username;  // This can be their email or login
    private String password;
}