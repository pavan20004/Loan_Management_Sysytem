package com.example.loan.controller;

import com.example.loan.dto.LoanRequest;
import com.example.loan.entity.LoanApplication;
import com.example.loan.security.UserDetailsImpl;
import com.example.loan.service.LoanService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final LoanService loanService;

    public LoanController(LoanService loanService) {
        this.loanService = loanService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<LoanApplication> applyForLoan(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                                        @Valid @RequestBody LoanRequest request) {
        return ResponseEntity.ok(loanService.applyForLoan(userDetails.getId(), request));
    }

    @GetMapping("/my-loans")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<LoanApplication>> getMyLoans(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(loanService.getCustomerLoans(userDetails.getId()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<LoanApplication>> getAllLoans() {
        return ResponseEntity.ok(loanService.getAllLoans());
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approveLoan(@PathVariable Long id) {
        loanService.approveLoan(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> rejectLoan(@PathVariable Long id) {
        loanService.rejectLoan(id);
        return ResponseEntity.ok().build();
    }
}
