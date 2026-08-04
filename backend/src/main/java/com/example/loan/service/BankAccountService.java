package com.example.loan.service;

import com.example.loan.entity.BankAccount;
import com.example.loan.entity.Customer;
import com.example.loan.repository.BankAccountRepository;
import com.example.loan.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BankAccountService {

    private final BankAccountRepository bankAccountRepository;
    private final CustomerRepository customerRepository;

    public BankAccount addBankAccount(Long userId, BankAccount request) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        // If it's the first account, make it primary
        List<BankAccount> existingAccounts = bankAccountRepository.findByCustomerId(customer.getId());
        boolean isPrimary = existingAccounts.isEmpty();

        BankAccount account = BankAccount.builder()
                .customer(customer)
                .bankName(request.getBankName())
                .accountNumber(request.getAccountNumber())
                .ifscCode(request.getIfscCode())
                .isPrimary(isPrimary)
                .addedAt(LocalDateTime.now())
                .build();

        return bankAccountRepository.save(account);
    }

    public List<BankAccount> getCustomerBankAccounts(Long userId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
        return bankAccountRepository.findByCustomerId(customer.getId());
    }

    public void setPrimaryAccount(Long userId, Long accountId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        List<BankAccount> accounts = bankAccountRepository.findByCustomerId(customer.getId());
        
        for (BankAccount acc : accounts) {
            if (acc.getId().equals(accountId)) {
                acc.setPrimary(true);
            } else {
                acc.setPrimary(false);
            }
        }
        bankAccountRepository.saveAll(accounts);
    }
}
