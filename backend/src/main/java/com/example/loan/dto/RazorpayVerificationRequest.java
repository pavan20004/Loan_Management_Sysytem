package com.example.loan.dto;

import lombok.Data;

@Data
public class RazorpayVerificationRequest {
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    private Long referenceId;
    private String type;
}
