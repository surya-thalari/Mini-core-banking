package com.banking.notification.service;

import com.banking.notification.dto.NotificationRequest;
import com.banking.notification.dto.NotificationResponse;
import com.banking.notification.entity.Notification;
import com.banking.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationResponse sendNotification(NotificationRequest request) {
        log.info("Sending notification to user: {} ({}), type: {}", request.getEmail(), request.getUserId(), request.getType());

        Notification notification = Notification.builder()
                .userId(request.getUserId())
                .email(request.getEmail())
                .title(request.getTitle())
                .message(request.getMessage())
                .type(request.getType())
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();

        Notification saved = notificationRepository.save(notification);
        log.info("Notification saved with ID: {}", saved.getId());

        return mapToResponse(saved);
    }

    public List<NotificationResponse> getMyNotifications(String email) {
        log.info("Fetching notifications for: {}", email);
        return notificationRepository.findByEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public NotificationResponse markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with ID: " + id));

        notification.setRead(true);
        Notification updated = notificationRepository.save(notification);
        log.info("Marked notification {} as read", id);

        return mapToResponse(updated);
    }

    @Transactional
    public void markAllAsRead(String email) {
        int count = notificationRepository.markAllAsReadByEmail(email);
        log.info("Marked {} notifications as read for {}", count, email);
    }

    public long getUnreadCount(String email) {
        return notificationRepository.countByEmailAndIsRead(email, false);
    }

    public List<NotificationResponse> getAllNotifications() {
        log.info("Admin fetching all notifications");
        return notificationRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private NotificationResponse mapToResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .userId(notification.getUserId())
                .email(notification.getEmail())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .isRead(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
