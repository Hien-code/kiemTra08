package com.example.bookstore.services;

import com.example.bookstore.models.User;
import com.example.bookstore.payload.request.LoginRequest;
import com.example.bookstore.payload.request.SignupRequest;
import com.example.bookstore.payload.response.JwtResponse;
import com.example.bookstore.payload.response.MessageResponse;
import com.example.bookstore.repositories.UserRepository;
import com.example.bookstore.security.jwt.JwtUtils;
import com.example.bookstore.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String role = userDetails.getAuthorities().iterator().next().getAuthority();

        return new JwtResponse(jwt, userDetails.getId(), userDetails.getUsername(), role);
    }

    public MessageResponse registerUser(SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            throw new RuntimeException("Error: Username is already taken!");
        }

        // Create new user's account
        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        
        String role = signUpRequest.getRole();
        if (role == null || role.isEmpty()) {
            role = "ROLE_USER";
        } else if (!role.equals("ROLE_ADMIN") && !role.equals("ROLE_USER")) {
            role = "ROLE_USER";
        }
        user.setRole(role);

        userRepository.save(user);

        return new MessageResponse("User registered successfully!");
    }
}
