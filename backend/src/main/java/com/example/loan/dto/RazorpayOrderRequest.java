package com.example.loan.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class RazorpayOrderRequest {
    private BigDecimal amount;
    private Long referenceId; // Can be scheduleId or loanId
    private String type; // e.g., "INSTALLMENT" or "FULL_REPAYMENT"
}
