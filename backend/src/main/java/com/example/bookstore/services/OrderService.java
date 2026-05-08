package com.example.bookstore.services;

import com.example.bookstore.models.Book;
import com.example.bookstore.models.Order;
import com.example.bookstore.models.OrderItem;
import com.example.bookstore.models.User;
import com.example.bookstore.payload.request.OrderRequest;
import com.example.bookstore.repositories.BookRepository;
import com.example.bookstore.repositories.OrderItemRepository;
import com.example.bookstore.repositories.OrderRepository;
import com.example.bookstore.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    @Transactional
    public Order createOrder(OrderRequest orderRequest) {
        User user = userRepository.findById(orderRequest.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Order order = new Order();
        order.setUser(user);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("COMPLETED"); // Giả sử thanh toán thành công luôn
        
        BigDecimal totalAmount = BigDecimal.ZERO;
        order = orderRepository.save(order); // Lưu order để có ID

        for (OrderRequest.OrderItemRequest itemRequest : orderRequest.getItems()) {
            Book book = bookRepository.findById(itemRequest.getBookId())
                    .orElseThrow(() -> new RuntimeException("Book not found"));

            if (book.getQuantity() < itemRequest.getQuantity()) {
                throw new RuntimeException("Not enough books in stock for title: " + book.getTitle());
            }

            // Trừ số lượng sách
            book.setQuantity(book.getQuantity() - itemRequest.getQuantity());
            bookRepository.save(book);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setBook(book);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setPrice(book.getPrice());

            orderItemRepository.save(orderItem);

            BigDecimal itemTotal = book.getPrice().multiply(new BigDecimal(itemRequest.getQuantity()));
            totalAmount = totalAmount.add(itemTotal);
        }

        order.setTotalAmount(totalAmount);
        return orderRepository.save(order);
    }
}
