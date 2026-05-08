package com.example.bookstore.controllers;

import com.example.bookstore.services.AiRecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private AiRecommendationService aiService;

    @PostMapping
    public ResponseEntity<String> chat(@RequestBody Map<String, String> payload) {
        String message = payload.get("message");
        if (message == null || message.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Tin nhắn không được để trống");
        }
        return ResponseEntity.ok(aiService.chatWithAI(message));
    }
}
