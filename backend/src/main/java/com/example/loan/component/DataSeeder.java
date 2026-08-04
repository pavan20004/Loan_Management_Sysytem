package com.example.loan.component;

import com.example.loan.entity.LoanCategory;
import com.example.loan.entity.LoanProduct;
import com.example.loan.repository.LoanCategoryRepository;
import com.example.loan.repository.LoanProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final LoanProductRepository loanProductRepository;
    private final LoanCategoryRepository loanCategoryRepository;

    @Override
    public void run(String... args) throws Exception {
        seedLoanProducts();
    }

    private void seedLoanProducts() {
        if (loanCategoryRepository.count() == 0) {
            List<LoanCategory> categories = List.of(
                    LoanCategory.builder().name("Personal").description("Loans for personal expenses").build(),
                    LoanCategory.builder().name("Auto").description("Vehicle financing").build(),
                    LoanCategory.builder().name("Home").description("Mortgages and home improvement").build(),
                    LoanCategory.builder().name("Business").description("Commercial and SME loans").build()
            );
            loanCategoryRepository.saveAll(categories);
            System.out.println("Seeded initial Loan Categories.");
        }

        if (loanProductRepository.count() == 0) {
            LoanCategory personal = loanCategoryRepository.findByName("Personal").orElseThrow();
            LoanCategory auto = loanCategoryRepository.findByName("Auto").orElseThrow();
            LoanCategory home = loanCategoryRepository.findByName("Home").orElseThrow();
            LoanCategory business = loanCategoryRepository.findByName("Business").orElseThrow();

            List<LoanProduct> products = List.of(
                    LoanProduct.builder()
                            .name("Personal Loan")
                            .description("Quick cash for personal needs with flexible repayment terms.")
                            .loanAmount(new BigDecimal("50000.00"))
                            .baseInterestRate(new BigDecimal("12.0"))
                            .termMonths(60)
                            .iconClass("flaticon-004-assistance")
                            .active(true)
                            .category(personal)
                            .build(),
                    LoanProduct.builder()
                            .name("Auto Loan")
                            .description("Finance your dream car with competitive interest rates.")
                            .loanAmount(new BigDecimal("100000.00"))
                            .baseInterestRate(new BigDecimal("7.5"))
                            .termMonths(84)
                            .iconClass("flaticon-038-wall-clock")
                            .active(true)
                            .category(auto)
                            .build(),
                    LoanProduct.builder()
                            .name("Home Loan")
                            .description("Upgrade your living space or buy your dream house.")
                            .loanAmount(new BigDecimal("1000000.00"))
                            .baseInterestRate(new BigDecimal("6.5"))
                            .termMonths(360)
                            .iconClass("flaticon-012-24-hours")
                            .active(true)
                            .category(home)
                            .build(),
                    LoanProduct.builder()
                            .name("Business Loan")
                            .description("Capital to kickstart or expand your entrepreneurial journey.")
                            .loanAmount(new BigDecimal("500000.00"))
                            .baseInterestRate(new BigDecimal("14.0"))
                            .termMonths(120)
                            .iconClass("flaticon-010-contract")
                            .active(true)
                            .category(business)
                            .build()
            );
            loanProductRepository.saveAll(products);
            System.out.println("Seeded initial Loan Products.");
        }
    }
}
