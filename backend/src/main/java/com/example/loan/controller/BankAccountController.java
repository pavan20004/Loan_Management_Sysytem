package com.example.loan.controller;

import com.example.loan.entity.BankAccount;
import com.example.loan.security.UserDetailsImpl;
import com.example.loan.service.BankAccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bank-accounts")
@RequiredArgsConstructor
public class BankAccountController {

    private final BankAccountService bankAccountService;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<BankAccount> addBankAccount(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestBody BankAccount bankAccount) {
        return ResponseEntity.ok(bankAccountService.addBankAccount(userDetails.getId(), bankAccount));
    }

    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<BankAccount>> getMyBankAccounts(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(bankAccountService.getCustomerBankAccounts(userDetails.getId()));
    }

    @PutMapping("/{id}/set-primary")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Void> setPrimaryAccount(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id) {
        bankAccountService.setPrimaryAccount(userDetails.getId(), id);
        return ResponseEntity.ok().build();
    }
}
