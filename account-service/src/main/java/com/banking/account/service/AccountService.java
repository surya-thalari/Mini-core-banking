package com.banking.account.service;

import com.banking.account.dto.AccountCreateRequest;
import com.banking.account.dto.AccountResponse;
import com.banking.account.entity.Account;
import com.banking.account.feign.NotificationClient;
import com.banking.account.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AccountService {

    private final AccountRepository accountRepository;
    private final NotificationClient notificationClient;

    @Transactional
    public AccountResponse createAccount(AccountCreateRequest request, String email, Long userId) {
        String accountNumber = generateUniqueAccountNumber();

        Account account = Account.builder()
                .accountNumber(accountNumber)
                .accountHolderName(request.getAccountHolderName())
                .email(email)
                .userId(userId)
                .accountType(request.getAccountType())
                .balance(BigDecimal.ZERO)
                .isActive(true)
                .build();

        Account savedAccount = accountRepository.save(account);

        try {
            notificationClient.sendNotification(NotificationClient.NotificationRequest.builder()
                    .userId(userId)
                    .email(email)
                    .title("Account Created")
                    .message("Your " + request.getAccountType() + " account has been created successfully. Account Number: " + accountNumber)
                    .type("ACCOUNT_CREATED")
                    .build());
        } catch (Exception e) {
            log.warn("Failed to send account creation notification: {}", e.getMessage());
        }

        return mapToResponse(savedAccount);
    }

    public List<AccountResponse> getMyAccounts(String email) {
        return accountRepository.findByEmail(email)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public AccountResponse getAccountById(Long id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found with id: " + id));
        return mapToResponse(account);
    }

    public AccountResponse getAccountByNumber(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found with number: " + accountNumber));
        return mapToResponse(account);
    }

    @Transactional
    public AccountResponse deposit(String accountNumber, BigDecimal amount) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found with number: " + accountNumber));

        if (!account.isActive()) {
            throw new RuntimeException("Account is inactive: " + accountNumber);
        }

        account.setBalance(account.getBalance().add(amount));
        Account updated = accountRepository.save(account);

        try {
            notificationClient.sendNotification(NotificationClient.NotificationRequest.builder()
                    .userId(account.getUserId())
                    .email(account.getEmail())
                    .title("Deposit Successful")
                    .message("Amount " + amount + " has been deposited to account " + accountNumber + ". New balance: " + updated.getBalance())
                    .type("DEPOSIT")
                    .build());
        } catch (Exception e) {
            log.warn("Failed to send deposit notification: {}", e.getMessage());
        }

        return mapToResponse(updated);
    }

    @Transactional
    public AccountResponse withdraw(String accountNumber, BigDecimal amount) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found with number: " + accountNumber));

        if (!account.isActive()) {
            throw new RuntimeException("Account is inactive: " + accountNumber);
        }

        if (account.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient funds. Available balance: " + account.getBalance());
        }

        account.setBalance(account.getBalance().subtract(amount));
        Account updated = accountRepository.save(account);

        try {
            notificationClient.sendNotification(NotificationClient.NotificationRequest.builder()
                    .userId(account.getUserId())
                    .email(account.getEmail())
                    .title("Withdrawal Successful")
                    .message("Amount " + amount + " has been withdrawn from account " + accountNumber + ". New balance: " + updated.getBalance())
                    .type("WITHDRAWAL")
                    .build());
        } catch (Exception e) {
            log.warn("Failed to send withdrawal notification: {}", e.getMessage());
        }

        return mapToResponse(updated);
    }

    public List<AccountResponse> getAllAccounts() {
        return accountRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AccountResponse deactivateAccount(Long id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found with id: " + id));

        account.setActive(false);
        Account updated = accountRepository.save(account);
        log.info("Account {} deactivated", account.getAccountNumber());
        return mapToResponse(updated);
    }

    private String generateUniqueAccountNumber() {
        Random random = new Random();
        String accountNumber;
        do {
            long number = (long) (random.nextDouble() * 9_000_000_000L) + 1_000_000_000L;
            accountNumber = String.valueOf(number);
        } while (accountRepository.existsByAccountNumber(accountNumber));
        return accountNumber;
    }

    private AccountResponse mapToResponse(Account account) {
        return AccountResponse.builder()
                .id(account.getId())
                .accountNumber(account.getAccountNumber())
                .accountHolderName(account.getAccountHolderName())
                .email(account.getEmail())
                .userId(account.getUserId())
                .accountType(account.getAccountType())
                .balance(account.getBalance())
                .isActive(account.isActive())
                .createdAt(account.getCreatedAt())
                .updatedAt(account.getUpdatedAt())
                .build();
    }
}
