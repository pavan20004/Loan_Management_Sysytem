package com.example.loan.dto;

import lombok.Data;
import java.math.BigDecimal;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;

@Data
public class LoanProductRequest {
    @NotBlank
    private String name;

    @NotBlank
    private String description;

    @NotNull
    private BigDecimal loanAmount;

    @NotNull
    private BigDecimal baseInterestRate;

    @NotNull
    @Min(1)
    private Integer termMonths;

    private String iconClass;

    private boolean active = true;

    @NotNull
    private Long categoryId;
}
