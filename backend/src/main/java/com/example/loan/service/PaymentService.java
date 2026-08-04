package com.example.loan.service;

import com.example.loan.entity.RepaymentSchedule;
import com.example.loan.entity.RepaymentStatus;
import com.example.loan.repository.RepaymentScheduleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class PaymentService {

    private final RepaymentScheduleRepository repaymentRepository;
    private final com.example.loan.repository.PaymentTransactionRepository transactionRepository;
    private final com.example.loan.repository.LoanApplicationRepository loanRepository;

    public PaymentService(RepaymentScheduleRepository repaymentRepository, 
                          com.example.loan.repository.PaymentTransactionRepository transactionRepository,
                          com.example.loan.repository.LoanApplicationRepository loanRepository) {
        this.repaymentRepository = repaymentRepository;
        this.transactionRepository = transactionRepository;
        this.loanRepository = loanRepository;
    }

    public List<RepaymentSchedule> getSchedulesByLoanId(Long loanId) {
        return repaymentRepository.findByLoanApplicationId(loanId);
    }

    @Transactional
    public void payInstallment(Long scheduleId) {
        RepaymentSchedule schedule = repaymentRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException("Schedule not found"));

        if (schedule.getStatus() == RepaymentStatus.PAID) {
            throw new RuntimeException("Installment is already paid");
        }

        schedule.setStatus(RepaymentStatus.PAID);
        schedule.setPaymentDate(LocalDate.now());
        repaymentRepository.save(schedule);

        com.example.loan.entity.PaymentTransaction transaction = com.example.loan.entity.PaymentTransaction.builder()
                .repaymentSchedule(schedule)
                .amountPaid(schedule.getAmountDue())
                .paymentDate(java.time.LocalDateTime.now())
                .paymentMethod("BANK_TRANSFER") // Mocked for now
                .transactionReference(java.util.UUID.randomUUID().toString())
                .build();
        
        transactionRepository.save(transaction);
        
        checkAndCloseLoan(schedule.getLoanApplication());
    }

    private void checkAndCloseLoan(com.example.loan.entity.LoanApplication loan) {
        List<RepaymentSchedule> schedules = repaymentRepository.findByLoanApplicationId(loan.getId());
        boolean allPaid = schedules.stream().allMatch(s -> s.getStatus() == RepaymentStatus.PAID);
        if (allPaid) {
            loan.setStatus(com.example.loan.entity.LoanStatus.CLOSED);
            loanRepository.save(loan);
        }
    }

    @Transactional
    public void payFullLoan(Long loanId) {
        com.example.loan.entity.LoanApplication loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        List<RepaymentSchedule> schedules = repaymentRepository.findByLoanApplicationId(loanId);
        boolean anyPaid = false;
        
        for (RepaymentSchedule schedule : schedules) {
            if (schedule.getStatus() == RepaymentStatus.PENDING) {
                schedule.setStatus(RepaymentStatus.PAID);
                schedule.setPaymentDate(LocalDate.now());
                repaymentRepository.save(schedule);

                com.example.loan.entity.PaymentTransaction transaction = com.example.loan.entity.PaymentTransaction.builder()
                        .repaymentSchedule(schedule)
                        .amountPaid(schedule.getAmountDue())
                        .paymentDate(java.time.LocalDateTime.now())
                        .paymentMethod("BANK_TRANSFER") // Mocked for now
                        .transactionReference(java.util.UUID.randomUUID().toString())
                        .build();
                transactionRepository.save(transaction);
                anyPaid = true;
            }
        }
        
        if (anyPaid) {
            checkAndCloseLoan(loan);
        } else {
            throw new RuntimeException("No pending installments found to pay");
        }
    }
}
