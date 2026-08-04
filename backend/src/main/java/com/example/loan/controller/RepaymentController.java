package com.example.loan.controller;

import com.example.loan.entity.RepaymentSchedule;
import com.example.loan.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/repayments")
public class RepaymentController {

    private final PaymentService paymentService;

    public RepaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/loan/{loanId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<List<RepaymentSchedule>> getSchedules(@PathVariable Long loanId) {
        return ResponseEntity.ok(paymentService.getSchedulesByLoanId(loanId));
    }

    @PutMapping("/{id}/pay")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> payInstallment(@PathVariable Long id) {
        paymentService.payInstallment(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/loan/{loanId}/pay-full")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> payFullLoan(@PathVariable Long loanId) {
        paymentService.payFullLoan(loanId);
        return ResponseEntity.ok().build();
    }
}
