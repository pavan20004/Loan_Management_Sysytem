package com.example.loan.service;

import com.example.loan.entity.LoanProduct;
import com.example.loan.entity.LoanCategory;
import com.example.loan.repository.LoanProductRepository;
import com.example.loan.repository.LoanCategoryRepository;
import com.example.loan.dto.LoanProductRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LoanProductService {

    private final LoanProductRepository productRepository;
    private final LoanCategoryRepository categoryRepository;

    public LoanProductService(LoanProductRepository productRepository, LoanCategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<LoanProduct> getAllProducts() {
        return productRepository.findAll();
    }

    public List<LoanProduct> getActiveProducts() {
        return productRepository.findByActiveTrue();
    }

    public Optional<LoanProduct> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public LoanProduct createProduct(LoanProductRequest request) {
        LoanCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
                
        LoanProduct product = LoanProduct.builder()
                .name(request.getName())
                .description(request.getDescription())
                .loanAmount(request.getLoanAmount())
                .baseInterestRate(request.getBaseInterestRate())
                .termMonths(request.getTermMonths())
                .iconClass(request.getIconClass())
                .active(request.isActive())
                .category(category)
                .build();
                
        return productRepository.save(product);
    }

    public LoanProduct updateProduct(Long id, LoanProduct productDetails) {
        return productRepository.findById(id).map(existingProduct -> {
            existingProduct.setName(productDetails.getName());
            existingProduct.setDescription(productDetails.getDescription());
            existingProduct.setLoanAmount(productDetails.getLoanAmount());
            existingProduct.setBaseInterestRate(productDetails.getBaseInterestRate());
            existingProduct.setTermMonths(productDetails.getTermMonths());
            existingProduct.setIconClass(productDetails.getIconClass());
            existingProduct.setActive(productDetails.isActive());
            return productRepository.save(existingProduct);
        }).orElseThrow(() -> new RuntimeException("Product not found"));
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}
