package com.example.loan.service;

import com.example.loan.dto.LoanRequest;
import com.example.loan.entity.*;
import com.example.loan.repository.CustomerRepository;
import com.example.loan.repository.LoanApplicationRepository;
import com.example.loan.repository.RepaymentScheduleRepository;
import com.example.loan.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class LoanService {

    private final LoanApplicationRepository loanRepository;
    private final CustomerRepository customerRepository;
    private final RepaymentScheduleRepository repaymentRepository;
    private final com.example.loan.repository.LoanProductRepository loanProductRepository;
    private final NotificationRepository notificationRepository;

    public LoanService(LoanApplicationRepository loanRepository, CustomerRepository customerRepository, RepaymentScheduleRepository repaymentRepository, com.example.loan.repository.LoanProductRepository loanProductRepository, NotificationRepository notificationRepository) {
        this.loanRepository = loanRepository;
        this.customerRepository = customerRepository;
        this.repaymentRepository = repaymentRepository;
        this.loanProductRepository = loanProductRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public LoanApplication applyForLoan(Long userId, LoanRequest request) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        LoanProduct product = null;
        BigDecimal amount;
        BigDecimal appliedRate;
        Integer termMonths;
        String purpose;

        if (request.getProductId() != null) {
            product = loanProductRepository.findById(request.getProductId())
                    .orElseThrow(() -> new RuntimeException("Loan Product not found"));
            amount = product.getLoanAmount();
            appliedRate = product.getBaseInterestRate();
            termMonths = product.getTermMonths();
            purpose = product.getName();
        } else {
            if (request.getCustomAmount() == null || request.getCustomInterestRate() == null || request.getCustomTermMonths() == null) {
                throw new IllegalArgumentException("For custom loans, amount, interest rate, and term are required.");
            }
            amount = request.getCustomAmount();
            appliedRate = request.getCustomInterestRate();
            termMonths = request.getCustomTermMonths();
            purpose = "Custom Calculator Loan Request";
        }

        // Simulate credit score calculation (Basic heuristic based on income)
        int creditScore = 600;
        if (request.getMonthlyIncome() != null) {
            if (request.getMonthlyIncome().compareTo(new BigDecimal("5000")) > 0) creditScore += 50;
            if (request.getMonthlyIncome().compareTo(new BigDecimal("10000")) > 0) creditScore += 100;
        }
        if ("Employed".equalsIgnoreCase(request.getEmploymentStatus())) creditScore += 30;

        LoanApplication loan = LoanApplication.builder()
                .customer(customer)
                .loanProduct(product)
                .amount(amount)
                .termMonths(termMonths)
                .purpose(purpose)
                .monthlyIncome(request.getMonthlyIncome())
                .employmentStatus(request.getEmploymentStatus())
                .companyDetails(request.getCompanyDetails())
                .businessDetails(request.getBusinessDetails())
                .bankName(request.getBankName())
                .bankAccountNumber(request.getBankAccountNumber())
                .bankIfscCode(request.getBankIfscCode())
                .panCardDetails(request.getPanCardDetails())
                .adhaarCardDetails(request.getAdhaarCardDetails())
                .status(LoanStatus.PENDING)
                .applicationDate(LocalDateTime.now())
                .appliedInterestRate(appliedRate)
                .creditScore(creditScore)
                .build();

        return loanRepository.save(loan);
    }

    public List<LoanApplication> getCustomerLoans(Long userId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
        return loanRepository.findByCustomerId(customer.getId());
    }

    public List<LoanApplication> getAllLoans() {
        return loanRepository.findAll();
    }

    @Transactional
    public void approveLoan(Long loanId) {
        LoanApplication loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (loan.getStatus() != LoanStatus.PENDING) {
            throw new RuntimeException("Loan is already processed");
        }

        loan.setStatus(LoanStatus.APPROVED);
        loan.setAdminRemarks("Approved successfully after credit check.");
        loanRepository.save(loan);

        generateRepaymentSchedule(loan);

        Notification notification = Notification.builder()
                .user(loan.getCustomer().getUser())
                .message("Your loan application for ₹" + loan.getAmount() + " has been approved.")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);
    }

    @Transactional
    public void rejectLoan(Long loanId) {
        LoanApplication loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (loan.getStatus() != LoanStatus.PENDING) {
            throw new RuntimeException("Loan is already processed");
        }

        loan.setStatus(LoanStatus.REJECTED);
        loan.setAdminRemarks("Rejected due to company policy or insufficient credit.");
        loanRepository.save(loan);

        Notification notification = Notification.builder()
                .user(loan.getCustomer().getUser())
                .message("Your loan application for ₹" + loan.getAmount() + " has been rejected.")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);
    }

    @Transactional
    public void disburseLoan(Long loanId) {
        LoanApplication loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (loan.getStatus() != LoanStatus.APPROVED) {
            throw new RuntimeException("Loan must be approved before disbursement");
        }

        loan.setStatus(LoanStatus.DISBURSED);
        // Here you would typically integrate with a payment gateway to transfer funds to the customer's bank account
        loan.setAdminRemarks("Funds have been disbursed to customer's primary bank account.");
        loanRepository.save(loan);
    }

    private void generateRepaymentSchedule(LoanApplication loan) {
        BigDecimal principal = loan.getAmount();
        int terms = loan.getTermMonths();
        BigDecimal annualRate = loan.getAppliedInterestRate();

        if (annualRate == null) {
            annualRate = new BigDecimal("10.0"); // Fallback
        }

        // Monthly Interest Rate (r) = Annual Rate / 12 / 100
        BigDecimal monthlyRate = annualRate.divide(new BigDecimal("1200"), 8, RoundingMode.HALF_UP);
        
        // EMI = P * r * (1+r)^n / ((1+r)^n - 1)
        BigDecimal emi;
        if (monthlyRate.compareTo(BigDecimal.ZERO) == 0) {
            emi = principal.divide(BigDecimal.valueOf(terms), 2, RoundingMode.HALF_UP);
        } else {
            BigDecimal onePlusRToN = monthlyRate.add(BigDecimal.ONE).pow(terms);
            BigDecimal numerator = principal.multiply(monthlyRate).multiply(onePlusRToN);
            BigDecimal denominator = onePlusRToN.subtract(BigDecimal.ONE);
            emi = numerator.divide(denominator, 2, RoundingMode.HALF_UP);
        }

        BigDecimal remainingBalance = principal;
        LocalDate dueDate = LocalDate.now().plusMonths(1);

        for (int i = 0; i < terms; i++) {
            BigDecimal interestDue = remainingBalance.multiply(monthlyRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal principalDue = emi.subtract(interestDue);

            // Adjust for the last month due to rounding
            if (i == terms - 1) {
                principalDue = remainingBalance;
                emi = principalDue.add(interestDue);
            }

            remainingBalance = remainingBalance.subtract(principalDue);

            RepaymentSchedule schedule = RepaymentSchedule.builder()
                    .loanApplication(loan)
                    .amountDue(emi)
                    .principalDue(principalDue)
                    .interestDue(interestDue)
                    .dueDate(dueDate.plusMonths(i))
                    .status(RepaymentStatus.PENDING)
                    .build();
            repaymentRepository.save(schedule);
        }
    }
}
