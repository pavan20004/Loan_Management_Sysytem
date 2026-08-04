package com.example.loan.repository;

import com.example.loan.entity.LoanCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LoanCategoryRepository extends JpaRepository<LoanCategory, Long> {
    Optional<LoanCategory> findByName(String name);
}
