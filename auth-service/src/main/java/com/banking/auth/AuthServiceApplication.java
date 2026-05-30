package com.banking.auth;

import com.banking.auth.entity.Role;
import com.banking.auth.entity.User;
import com.banking.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
@Slf4j
public class AuthServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }

    @Bean
    public ApplicationRunner dataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() == 0) {
                log.info("Seeding initial users...");

                User admin = User.builder()
                        .fullName("Admin User")
                        .email("admin@bank.com")
                        .password(passwordEncoder.encode("Admin@123"))
                        .role(Role.ADMIN)
                        .active(true)
                        .createdAt(LocalDateTime.now())
                        .build();

                User staff = User.builder()
                        .fullName("Staff User")
                        .email("staff@bank.com")
                        .password(passwordEncoder.encode("Staff@123"))
                        .role(Role.STAFF)
                        .active(true)
                        .createdAt(LocalDateTime.now())
                        .build();

                User customer = User.builder()
                        .fullName("Customer User")
                        .email("customer@bank.com")
                        .password(passwordEncoder.encode("Customer@123"))
                        .role(Role.CUSTOMER)
                        .active(true)
                        .createdAt(LocalDateTime.now())
                        .build();

                userRepository.save(admin);
                userRepository.save(staff);
                userRepository.save(customer);

                log.info("Seeded users: admin@bank.com, staff@bank.com, customer@bank.com");
            } else {
                log.info("Users already exist, skipping seed.");
            }
        };
    }
}
