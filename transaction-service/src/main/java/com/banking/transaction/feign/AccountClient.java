package com.banking.transaction.feign;

import com.banking.transaction.dto.AccountResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@FeignClient(name = "account-service", fallback = AccountClientFallback.class)
public interface AccountClient {

    @GetMapping("/api/accounts/number/{accountNumber}")
    AccountResponse getAccountByNumber(@PathVariable("accountNumber") String accountNumber);

    @PutMapping("/api/accounts/{accountNumber}/deposit")
    void deposit(@PathVariable("accountNumber") String accountNumber,
                 @RequestBody BalanceUpdateRequest request);

    @PutMapping("/api/accounts/{accountNumber}/withdraw")
    void withdraw(@PathVariable("accountNumber") String accountNumber,
                  @RequestBody BalanceUpdateRequest request);

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    class BalanceUpdateRequest {
        private BigDecimal amount;
    }
}
