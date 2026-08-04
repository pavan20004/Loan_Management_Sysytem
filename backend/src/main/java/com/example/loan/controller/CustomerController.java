package com.example.loan.controller;

import com.example.loan.entity.Customer;
import com.example.loan.repository.CustomerRepository;
import com.example.loan.security.UserDetailsImpl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.example.loan.dto.CustomerProfileUpdateDto;
import com.example.loan.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerRepository customerRepository;
    private final DocumentService documentService;

    public CustomerController(CustomerRepository customerRepository, DocumentService documentService) {
        this.customerRepository = customerRepository;
        this.documentService = documentService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Customer> getMyProfile(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return customerRepository.findByUserId(userDetails.getId())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Customer> updateProfile(@AuthenticationPrincipal UserDetailsImpl userDetails, @RequestBody CustomerProfileUpdateDto dto) {
        return customerRepository.findByUserId(userDetails.getId()).map(customer -> {
            customer.setFirstName(dto.getFirstName());
            customer.setLastName(dto.getLastName());
            customer.setEmail(dto.getEmail());
            customer.setPhone(dto.getPhone());
            customer.setPanCardNumber(dto.getPanCardNumber());
            customer.setAadhaarCardNumber(dto.getAadhaarCardNumber());
            customer.setIncome(dto.getIncome());
            customerRepository.save(customer);
            return ResponseEntity.ok(customer);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/profile/photo")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Customer> uploadProfilePhoto(@AuthenticationPrincipal UserDetailsImpl userDetails, @RequestParam("file") MultipartFile file) {
        return customerRepository.findByUserId(userDetails.getId()).map(customer -> {
            // Reusing DocumentService logic but we just need a URL or path. 
            // The document service saves the file and returns a Document. We can just use it and set the path.
            com.example.loan.entity.Document doc = documentService.uploadDocument(userDetails.getId(), file, "PROFILE_PHOTO");
            customer.setProfilePhotoPath("/api/documents/download/" + doc.getId());
            customerRepository.save(customer);
            return ResponseEntity.ok(customer);
        }).orElse(ResponseEntity.notFound().build());
    }
}
