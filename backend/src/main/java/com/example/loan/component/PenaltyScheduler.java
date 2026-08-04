package com.example.loan.component;

import com.example.loan.entity.RepaymentSchedule;
import com.example.loan.entity.RepaymentStatus;
import com.example.loan.repository.RepaymentScheduleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
public class PenaltyScheduler {

    private final RepaymentScheduleRepository repaymentRepository;

    // Run every day at midnight (for real world), but for testing we can run it more frequently.
    // We'll stick to a standard daily cron here: "0 0 0 * * *"
    // For demo purposes, we will use fixed rate or something, let's just use daily.
    @Scheduled(cron = "0 0 0 * * *")
    @Transactional
    public void applyLateFees() {
        List<RepaymentSchedule> schedules = repaymentRepository.findAll();
        LocalDate today = LocalDate.now();

        for (RepaymentSchedule schedule : schedules) {
            if (schedule.getStatus() == RepaymentStatus.PENDING && schedule.getDueDate().isBefore(today)) {
                // Mark as overdue
                schedule.setStatus(RepaymentStatus.OVERDUE);
                
                // Apply a flat $25 late fee
                BigDecimal newAmount = schedule.getAmountDue().add(new BigDecimal("25.00"));
                schedule.setAmountDue(newAmount);
                
                // Note: we could also add a transaction record for "Late Fee Applied" 
                // but modifying amount due is standard for simple systems.
                
                repaymentRepository.save(schedule);
                
                // Also update the loan status to OVERDUE if it's not already
                if (schedule.getLoanApplication().getStatus() == com.example.loan.entity.LoanStatus.DISBURSED 
                        || schedule.getLoanApplication().getStatus() == com.example.loan.entity.LoanStatus.ACTIVE) {
                    schedule.getLoanApplication().setStatus(com.example.loan.entity.LoanStatus.OVERDUE);
                }
            }
        }
    }
}
