package com.banking.transaction.feign;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import lombok.extern.slf4j.Slf4j;

@FeignClient(name = "notification-service", fallback = NotificationClient.NotificationClientFallback.class)
public interface NotificationClient {

    @PostMapping("/api/notifications/send")
    void sendNotification(@RequestBody NotificationRequest request);

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    class NotificationRequest {
        private Long userId;
        private String email;
        private String title;
        private String message;
        private String type;
    }

    @Component
    @Slf4j
    class NotificationClientFallback implements NotificationClient {
        @Override
        public void sendNotification(NotificationRequest request) {
            log.warn("Notification service unavailable. Skipping notification for email: {}",
                    request != null ? request.getEmail() : "unknown");
        }
    }
}
