package com.example.bookstore.payload.request;

import lombok.Data;

@Data
public class SignupRequest {
    private String username;
    private String password;
    private String role; // "ROLE_USER" hoặc "ROLE_ADMIN"
}
