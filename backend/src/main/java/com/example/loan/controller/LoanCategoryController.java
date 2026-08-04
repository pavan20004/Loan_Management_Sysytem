package com.example.loan.controller;

import com.example.loan.entity.LoanCategory;
import com.example.loan.repository.LoanCategoryRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loan-categories")
public class LoanCategoryController {

    private final LoanCategoryRepository loanCategoryRepository;

    public LoanCategoryController(LoanCategoryRepository loanCategoryRepository) {
        this.loanCategoryRepository = loanCategoryRepository;
    }

    @GetMapping
    public ResponseEntity<List<LoanCategory>> getAllCategories() {
        return ResponseEntity.ok(loanCategoryRepository.findAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LoanCategory> createCategory(@Valid @RequestBody LoanCategory category) {
        return ResponseEntity.ok(loanCategoryRepository.save(category));
    }
}
