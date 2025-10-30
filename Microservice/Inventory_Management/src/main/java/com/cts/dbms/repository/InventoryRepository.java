package com.cts.dbms.repository;

import com.cts.dbms.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {
	
	Optional<Inventory> findByBookId(Long bookId);
    List<Inventory> findByQuantityLessThanEqual(Integer threshold);
    List<Inventory> findByQuantity(Integer quantity);

    @Query("SELECT i FROM Inventory i WHERE i.quantity = 0")
    List<Inventory> findOutOfStockItems();
    void deleteByBookId(Long bookId);

}
