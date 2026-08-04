package com.example.loan.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "customers")
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String profilePhotoPath;
    private String panCardNumber;
    private String aadhaarCardNumber;
    private Double income;

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL)
    private java.util.List<Document> documents;

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL)
    private java.util.List<BankAccount> bankAccounts;
}
