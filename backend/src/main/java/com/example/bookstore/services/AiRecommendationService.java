package com.example.bookstore.services;

import org.springframework.ai.chat.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AiRecommendationService {

    // Spring AI ChatClient (Tự động inject nếu cấu hình API Key hợp lệ trong application.properties)
    // Để tránh lỗi ứng dụng không chạy được khi chưa có API Key, chúng ta dùng required = false
    @Autowired(required = false)
    private ChatClient chatClient;

    public String getBookRecommendation(String preferences) {
        if (chatClient == null) {
            return "AI Service is not configured. Please add your API key to application.properties.";
        }

        String prompt = "Tôi đang tìm một cuốn sách. Sở thích của tôi là: " + preferences + 
                        ". Hãy gợi ý cho tôi 3 cuốn sách phù hợp, kèm theo một đoạn tóm tắt ngắn cho mỗi cuốn.";
        
        try {
            return chatClient.call(prompt);
        } catch (Exception e) {
            return "Lỗi khi gọi AI Service: " + e.getMessage();
        }
    }

    public String chatWithAI(String message) {
        if (chatClient == null) {
            return "AI Service is not configured. Please add your API key to application.properties.";
        }

        try {
            return chatClient.call(message);
        } catch (Exception e) {
            return "Lỗi khi gọi AI Service: " + e.getMessage();
        }
    }
}
