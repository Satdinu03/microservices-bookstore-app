package com.cts.dbms.repository;

import com.cts.dbms.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByUserId(Long userId);

    Optional<Wishlist> findByUserIdAndBookId(Long userId, String bookId);

    boolean existsByUserIdAndBookId(Long userId, String bookId);

    @Query("SELECT w.bookId FROM Wishlist w WHERE w.userId = :userId")
    List<String> findBookIdsByUserId(Long userId);
}