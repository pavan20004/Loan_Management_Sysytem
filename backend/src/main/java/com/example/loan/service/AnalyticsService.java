package com.example.loan.service;

import com.example.loan.entity.LoanStatus;
import com.example.loan.repository.LoanApplicationRepository;
import com.example.loan.repository.PaymentTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final LoanApplicationRepository loanRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;

    public Map<String, Object> getAdminDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalActiveLoans = loanRepository.findAll().stream()
                .filter(l -> l.getStatus() == LoanStatus.ACTIVE || l.getStatus() == LoanStatus.DISBURSED)
                .count();

        long totalPendingLoans = loanRepository.findAll().stream()
                .filter(l -> l.getStatus() == LoanStatus.PENDING)
                .count();

        long totalOverdueLoans = loanRepository.findAll().stream()
                .filter(l -> l.getStatus() == LoanStatus.OVERDUE || l.getStatus() == LoanStatus.DEFAULTED)
                .count();

        BigDecimal totalDisbursed = loanRepository.findAll().stream()
                .filter(l -> l.getStatus() == LoanStatus.ACTIVE || l.getStatus() == LoanStatus.DISBURSED 
                          || l.getStatus() == LoanStatus.CLOSED || l.getStatus() == LoanStatus.OVERDUE)
                .map(l -> l.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalCollected = paymentTransactionRepository.findAll().stream()
                .map(t -> t.getAmountPaid())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        stats.put("totalActiveLoans", totalActiveLoans);
        stats.put("totalPendingLoans", totalPendingLoans);
        stats.put("totalOverdueLoans", totalOverdueLoans);
        stats.put("totalDisbursed", totalDisbursed);
        stats.put("totalCollected", totalCollected);

        return stats;
    }
}
