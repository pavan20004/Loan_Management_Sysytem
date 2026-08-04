package com.example.loan.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "loan_applications")
public class LoanApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(nullable = false)
    private Integer termMonths;

    private String purpose;

    private BigDecimal monthlyIncome;
    private String employmentStatus;
    private String companyDetails;
    private String businessDetails;
    private String bankName;
    private String bankAccountNumber;
    private String bankIfscCode;
    private String panCardDetails;
    private String adhaarCardDetails;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LoanStatus status;

    private LocalDateTime applicationDate;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private LoanProduct loanProduct;

    private BigDecimal appliedInterestRate;
    private Integer creditScore;
    private String adminRemarks;

    @OneToMany(mappedBy = "loanApplication", cascade = CascadeType.ALL)
    private List<RepaymentSchedule> repaymentSchedules;
}
