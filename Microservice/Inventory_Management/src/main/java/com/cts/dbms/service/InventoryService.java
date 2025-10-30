package com.cts.dbms.service;

import com.cts.dbms.dto.BookDTO;
import com.cts.dbms.dto.OrderItemDTO;
import com.cts.dbms.entity.Inventory;
import com.cts.dbms.repository.InventoryRepository;
//import com.cts.dbms.repository.PurchaseOrderFeignClient;
import com.cts.dbms.repository.BookFeignClient;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@Slf4j
public class InventoryService {

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private BookFeignClient bookFeignClient;

    private static final int LOW_STOCK_THRESHOLD = 5;

    public void syncBookStock(Long bookId, int stockQuantity) {
        // Find existing inventory by bookId, or if not found, create new one
        Inventory inventory = inventoryRepository.findByBookId(bookId)
            .orElse(Inventory.builder()
                .bookId(bookId)
                .quantity(0)
                .build());
        inventory.setQuantity(stockQuantity);
        inventoryRepository.save(inventory);
        trackStockLevels(bookId);
    }

      public void trackStockLevels(Long bookId) {
        Inventory inventory = inventoryRepository.findByBookId(bookId)
            .orElse(null);
        if (inventory != null && inventory.getQuantity() <= LOW_STOCK_THRESHOLD) {
            sendLowStockAlert(bookId, inventory.getQuantity());
        }
    }    
    
    private void sendLowStockAlert(Long bookId, int currentStock) {
        try {
            BookDTO book = bookFeignClient.getBookById(bookId.toString());
            log.warn("LOW STOCK ALERT: Book '{}' (ID: {}) has only {} items left",
                    book.getName(), bookId, currentStock);
        } catch (Exception e) {
            log.warn("LOW STOCK ALERT: Book ID: {} has only {} items left (failed to get book details: {})",
                    bookId, currentStock, e.getMessage());
        }
    }

    public List<Inventory> getLowStockItems() {
        return inventoryRepository.findByQuantityLessThanEqual(LOW_STOCK_THRESHOLD);
    }

    public List<Inventory> getOutOfStockItems() {
        return inventoryRepository.findOutOfStockItems();
    }   
    
    public void deleteBookStock(Long bookId) {
        Optional<Inventory> inventoryOpt = inventoryRepository.findByBookId(bookId);
        inventoryOpt.ifPresent(inventoryRepository::delete);
    }

    public void deleteByInventoryId(Long inventoryId) {
        inventoryRepository.deleteById(inventoryId);
    }   
    
    public void reduceStockOnPurchase(List<OrderItemDTO> orderDTOList) {
        for (OrderItemDTO orderDTO : orderDTOList) {
            Long bookId = Long.parseLong(orderDTO.getBookId());
            
            // Handle duplicate records by getting all and using the first one
            List<Inventory> inventories = inventoryRepository.findAll().stream()
                .filter(inv -> bookId.equals(inv.getBookId()))
                .toList();
                
            if (inventories.isEmpty()) {
                throw new RuntimeException("Book not found in inventory: " + orderDTO.getBookId());
            }
            
            Inventory inventory = inventories.get(0); // Use first match
            
            // Clean up duplicates if any exist
            if (inventories.size() > 1) {
                for (int i = 1; i < inventories.size(); i++) {
                    inventoryRepository.delete(inventories.get(i));
                }
            }

            int newQuantity = inventory.getQuantity() - orderDTO.getQuantity();
            if (newQuantity < 0) {
                throw new RuntimeException("Not enough stock for book: " + orderDTO.getBookId());
            }

            inventory.setQuantity(newQuantity);
            inventoryRepository.save(inventory);

            // Skip book service update for now to avoid circular calls
            log.info("Inventory updated for book ID: {} to quantity: {}", bookId, newQuantity);

            trackStockLevels(bookId);
        }
    }
    public Inventory addInventory(Inventory inventory) {
        // For one-to-one relationship, inventoryId should be provided (same as bookId)
        return inventoryRepository.save(inventory);
    }    
    
    public Inventory getInventoryByBookId(Long bookId) {
        return inventoryRepository.findByBookId(bookId)
            .orElseThrow(() -> new RuntimeException("Book not found in inventory"));
    }

    public Inventory saveInventory(Inventory inventory) {
        return inventoryRepository.save(inventory);
    }    
    
    public void updateInventoryBookId(Long inventoryId, Long bookId) {
        Optional<Inventory> inventoryOpt = inventoryRepository.findById(inventoryId);
        if (inventoryOpt.isPresent()) {
            Inventory inventory = inventoryOpt.get();
            inventory.setBookId(bookId);
            inventoryRepository.save(inventory);
            log.info("Updated inventory ID: {} with book ID: {}", inventoryId, bookId);
        } else {
            log.warn("Inventory not found with ID: {}", inventoryId);
        }
    }

}
