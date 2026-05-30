package com.banking.transaction.feign;

import com.banking.transaction.dto.AccountResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class AccountClientFallback implements AccountClient {

    @Override
    public AccountResponse getAccountByNumber(String accountNumber) {
        log.error("Account service unavailable. Cannot fetch account: {}", accountNumber);
        throw new RuntimeException("Account service is currently unavailable. Please try again later.");
    }

    @Override
    public void deposit(String accountNumber, BalanceUpdateRequest request) {
        log.error("Account service unavailable. Cannot deposit to account: {}", accountNumber);
        throw new RuntimeException("Account service is currently unavailable. Please try again later.");
    }

    @Override
    public void withdraw(String accountNumber, BalanceUpdateRequest request) {
        log.error("Account service unavailable. Cannot withdraw from account: {}", accountNumber);
        throw new RuntimeException("Account service is currently unavailable. Please try again later.");
    }
}
