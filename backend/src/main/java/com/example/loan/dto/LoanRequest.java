package com.example.loan.dto;

import lombok.Data;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

@Data
public class LoanRequest {
    private Long productId;
    
    private BigDecimal customAmount;
    private BigDecimal customInterestRate;
    private Integer customTermMonths;
    
    private BigDecimal monthlyIncome;
    
    private String companyDetails;
    
    private String businessDetails;
    
    @NotBlank
    private String employmentStatus;
    
    @NotBlank
    private String bankName;
    
    @NotBlank
    private String bankAccountNumber;
    
    @NotBlank
    private String bankIfscCode;
    
    @NotBlank
    private String panCardDetails;
    
    @NotBlank
    private String adhaarCardDetails;
}
