package com.example.bookstore;

import com.example.bookstore.models.Book;
import com.example.bookstore.models.User;
import com.example.bookstore.repositories.BookRepository;
import com.example.bookstore.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Tạo tài khoản Admin nếu chưa có
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("123456"));
            admin.setRole("ROLE_ADMIN");
            userRepository.save(admin);
            System.out.println("Đã tạo tài khoản Admin: admin / 123456");
        }

        // Tạo tài khoản User nếu chưa có
        if (!userRepository.existsByUsername("user")) {
            User user = new User();
            user.setUsername("user");
            user.setPassword(passwordEncoder.encode("123456"));
            user.setRole("ROLE_USER");
            userRepository.save(user);
            System.out.println("Đã tạo tài khoản User: user / 123456");
        }

        // Tạo một đống sách mẫu nếu kho sách trống
        if (bookRepository.count() == 0) {
            // Sách văn học / Tiểu thuyết
            Book book1 = new Book(null, "Học Kinh Doanh", "J.K. Rowling", new BigDecimal("150000"), 50, "");
            Book book2 = new Book(null, "Làm Giàu Không Khó", "Paulo Coelho", new BigDecimal("79000"), 120, "");
            Book book3 = new Book(null, "Thiên Đường Tình Yêu", "Jeffrey Archer", new BigDecimal("120000"), 45, "");

            // Sách phát triển bản thân / Kinh tế
            Book book4 = new Book(null, "3000 Từ Vựng Cơ Bản", "Dale Carnegie", new BigDecimal("85000"), 100, "");
            Book book5 = new Book(null, "Tư Duy Nhanh Và Chậm", "Daniel Kahneman", new BigDecimal("180000"), 60, "");
            Book book6 = new Book(null, "Cha Giàu Cha Nghèo", "Robert Kiyosaki", new BigDecimal("110000"), 80, "");

            // Sách khoa học / Lịch sử
            Book book7 = new Book(null, "Sapiens: Lược Sử Loài Người", "Yuval Noah Harari", new BigDecimal("250000"), 30, "");
            Book book8 = new Book(null, "Vũ Trụ", "Carl Sagan", new BigDecimal("165000"), 40, "");

            // Sách chuyên ngành IT (Chuẩn sinh viên SE)
            Book book9 = new Book(null, "Clean Code", "Robert C. Martin", new BigDecimal("350000"), 20, "");
            Book book10 = new Book(null, "Design Patterns", "Erich Gamma", new BigDecimal("420000"), 15, "");
            Book book11 = new Book(null, "Giải Tích 1", "Nhiều tác giả", new BigDecimal("55000"), 150, "");

            bookRepository.saveAll(Arrays.asList(
                    book1, book2, book3, book4, book5, book6,
                    book7, book8, book9, book10, book11
            ));
            System.out.println("Đã đổ xong 11 cuốn sách mẫu vào Database!");
        }
    }
}