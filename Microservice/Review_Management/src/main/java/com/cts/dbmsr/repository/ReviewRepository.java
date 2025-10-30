package com.cts.dbmsr.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cts.dbmsr.Entity.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {
	    List<Review> findByBookId(Long bookId);
	    Optional<Review> findByUserIdAndBookId(Long userId, Long bookId);
	}

	
