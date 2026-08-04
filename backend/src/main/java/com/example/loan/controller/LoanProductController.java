package com.example.loan.controller;

import com.example.loan.dto.LoanProductRequest;
import com.example.loan.entity.LoanProduct;
import com.example.loan.service.LoanProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loan-products")
@RequiredArgsConstructor
public class LoanProductController {

    private final LoanProductService loanProductService;

    // Both admin and customer can view active products
    @GetMapping
    public ResponseEntity<List<LoanProduct>> getActiveProducts() {
        return ResponseEntity.ok(loanProductService.getActiveProducts());
    }

    // Only Admin can view all including inactive ones
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<LoanProduct>> getAllProducts() {
        return ResponseEntity.ok(loanProductService.getAllProducts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LoanProduct> getProductById(@PathVariable Long id) {
        return loanProductService.getProductById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LoanProduct> createProduct(@Valid @RequestBody LoanProductRequest product) {
        return ResponseEntity.ok(loanProductService.createProduct(product));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LoanProduct> updateProduct(@PathVariable Long id, @RequestBody LoanProduct product) {
        return ResponseEntity.ok(loanProductService.updateProduct(id, product));
    }

    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    public ResponseEntity<java.util.Map<String, String>> handleDataIntegrityViolation(org.springframework.dao.DataIntegrityViolationException ex) {
        return ResponseEntity.badRequest().body(java.util.Map.of("message", "A product with this name already exists or invalid data provided."));
    }
}
