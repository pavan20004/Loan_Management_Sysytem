package com.example.loan.dto;

import lombok.Data;

@Data
public class CustomerProfileUpdateDto {
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String panCardNumber;
    private String aadhaarCardNumber;
    private Double income;
}
