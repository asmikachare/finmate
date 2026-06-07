package com.finmate.repository;

import com.finmate.model.Category;
import com.finmate.model.Transaction;
import com.finmate.model.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByType(TransactionType type);

    List<Transaction> findByCategoryAndType(Category category, TransactionType type);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.type = :type AND t.category = :category")
    double sumByCategoryAndType(@Param("category") Category category, @Param("type") TransactionType type);
}
