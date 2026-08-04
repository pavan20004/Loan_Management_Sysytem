package com.example.loan.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "loan_products")
public class LoanProduct {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal loanAmount;

    @Column(nullable = false)
    private BigDecimal baseInterestRate;

    @Column(nullable = false)
    private Integer termMonths;
    
    private String iconClass; // e.g. "flaticon-004-assistance"
    
    @ManyToOne
    @JoinColumn(name = "category_id")
    private LoanCategory category;
    
    @Builder.Default
    @Column(nullable = false)
    private boolean active = true;
}
