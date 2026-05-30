package com.banking.transaction.service;

import com.banking.transaction.dto.TransactionRequest;
import com.banking.transaction.dto.TransactionResponse;
import com.banking.transaction.dto.TransferRequest;
import com.banking.transaction.entity.Transaction;
import com.banking.transaction.entity.TransactionType;
import com.banking.transaction.feign.AccountClient;
import com.banking.transaction.feign.NotificationClient;
import com.banking.transaction.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountClient accountClient;
    private final NotificationClient notificationClient;

    @Transactional
    public TransactionResponse deposit(TransactionRequest request, String performedByEmail) {
        Transaction transaction = Transaction.builder()
                .transactionId(generateTransactionId())
                .toAccountNumber(request.getAccountNumber())
                .amount(request.getAmount())
                .transactionType(TransactionType.DEPOSIT)
                .description(request.getDescription() != null ? request.getDescription() : "Deposit")
                .status("PENDING")
                .performedByEmail(performedByEmail)
                .build();

        try {
            accountClient.deposit(request.getAccountNumber(),
                    new AccountClient.BalanceUpdateRequest(request.getAmount()));
            transaction.setStatus("SUCCESS");
            log.info("Deposit of {} to account {} successful", request.getAmount(), request.getAccountNumber());

            sendTransactionNotification(performedByEmail, null,
                    "Deposit Successful",
                    "Deposit of " + request.getAmount() + " to account " + request.getAccountNumber() + " was successful.",
                    "DEPOSIT");
        } catch (Exception e) {
            transaction.setStatus("FAILED");
            log.error("Deposit failed for account {}: {}", request.getAccountNumber(), e.getMessage());
            Transaction saved = transactionRepository.save(transaction);
            throw new RuntimeException("Deposit failed: " + e.getMessage());
        }

        return mapToResponse(transactionRepository.save(transaction));
    }

    @Transactional
    public TransactionResponse withdraw(TransactionRequest request, String performedByEmail) {
        Transaction transaction = Transaction.builder()
                .transactionId(generateTransactionId())
                .fromAccountNumber(request.getAccountNumber())
                .amount(request.getAmount())
                .transactionType(TransactionType.WITHDRAWAL)
                .description(request.getDescription() != null ? request.getDescription() : "Withdrawal")
                .status("PENDING")
                .performedByEmail(performedByEmail)
                .build();

        try {
            accountClient.withdraw(request.getAccountNumber(),
                    new AccountClient.BalanceUpdateRequest(request.getAmount()));
            transaction.setStatus("SUCCESS");
            log.info("Withdrawal of {} from account {} successful", request.getAmount(), request.getAccountNumber());

            sendTransactionNotification(performedByEmail, null,
                    "Withdrawal Successful",
                    "Withdrawal of " + request.getAmount() + " from account " + request.getAccountNumber() + " was successful.",
                    "WITHDRAWAL");
        } catch (Exception e) {
            transaction.setStatus("FAILED");
            log.error("Withdrawal failed for account {}: {}", request.getAccountNumber(), e.getMessage());
            transactionRepository.save(transaction);
            throw new RuntimeException("Withdrawal failed: " + e.getMessage());
        }

        return mapToResponse(transactionRepository.save(transaction));
    }

    @Transactional
    public TransactionResponse transfer(TransferRequest request, String performedByEmail) {
        if (request.getFromAccountNumber().equals(request.getToAccountNumber())) {
            throw new RuntimeException("Cannot transfer to the same account");
        }

        Transaction transaction = Transaction.builder()
                .transactionId(generateTransactionId())
                .fromAccountNumber(request.getFromAccountNumber())
                .toAccountNumber(request.getToAccountNumber())
                .amount(request.getAmount())
                .transactionType(TransactionType.TRANSFER)
                .description(request.getDescription() != null ? request.getDescription() : "Transfer")
                .status("PENDING")
                .performedByEmail(performedByEmail)
                .build();

        try {
            // Withdraw from source
            accountClient.withdraw(request.getFromAccountNumber(),
                    new AccountClient.BalanceUpdateRequest(request.getAmount()));

            // Deposit to destination
            accountClient.deposit(request.getToAccountNumber(),
                    new AccountClient.BalanceUpdateRequest(request.getAmount()));

            transaction.setStatus("SUCCESS");
            log.info("Transfer of {} from account {} to account {} successful",
                    request.getAmount(), request.getFromAccountNumber(), request.getToAccountNumber());

            sendTransactionNotification(performedByEmail, null,
                    "Transfer Successful",
                    "Transfer of " + request.getAmount() + " from account " + request.getFromAccountNumber()
                            + " to account " + request.getToAccountNumber() + " was successful.",
                    "TRANSFER");
        } catch (Exception e) {
            transaction.setStatus("FAILED");
            log.error("Transfer failed: {}", e.getMessage());
            transactionRepository.save(transaction);
            throw new RuntimeException("Transfer failed: " + e.getMessage());
        }

        return mapToResponse(transactionRepository.save(transaction));
    }

    public List<TransactionResponse> getMyTransactions(String email) {
        return transactionRepository.findByPerformedByEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getTransactionsByAccount(String accountNumber) {
        return transactionRepository.findByAccountNumber(accountNumber)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getAllTransactions() {
        return transactionRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public TransactionResponse getTransactionById(Long id) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + id));
        return mapToResponse(transaction);
    }

    private String generateTransactionId() {
        return "TXN-" + UUID.randomUUID().toString().toUpperCase().replace("-", "").substring(0, 16);
    }

    private void sendTransactionNotification(String email, Long userId, String title, String message, String type) {
        try {
            notificationClient.sendNotification(NotificationClient.NotificationRequest.builder()
                    .userId(userId)
                    .email(email)
                    .title(title)
                    .message(message)
                    .type(type)
                    .build());
        } catch (Exception e) {
            log.warn("Failed to send transaction notification: {}", e.getMessage());
        }
    }

    private TransactionResponse mapToResponse(Transaction transaction) {
        return TransactionResponse.builder()
                .id(transaction.getId())
                .transactionId(transaction.getTransactionId())
                .fromAccountNumber(transaction.getFromAccountNumber())
                .toAccountNumber(transaction.getToAccountNumber())
                .amount(transaction.getAmount())
                .transactionType(transaction.getTransactionType())
                .description(transaction.getDescription())
                .status(transaction.getStatus())
                .performedByEmail(transaction.getPerformedByEmail())
                .createdAt(transaction.getCreatedAt())
                .build();
    }
}
