package com.cts.service;

import com.cts.dto.InventoryDTO;
import com.cts.feign.InventoryServiceClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class InventoryService {
    
    private final InventoryServiceClient inventoryServiceClient;
      public InventoryDTO checkInventory(Long bookId) {
        try {
            log.info("Checking inventory for book ID: {}", bookId);
            ResponseEntity<InventoryDTO> response = inventoryServiceClient.checkInventory(bookId);
            return response.getBody();
        } catch (Exception e) {
            log.error("Error checking inventory for book ID {}: {}", bookId, e.getMessage());
            return null;
        }
    }
      public String syncBookStock(Long bookId, int stockQuantity) {
        try {
            log.info("Syncing stock for book ID: {} with quantity: {}", bookId, stockQuantity);
            ResponseEntity<String> response = inventoryServiceClient.syncBookStock(bookId, stockQuantity);
            return response.getBody();
        } catch (Exception e) {
            log.error("Error syncing stock for book ID {}: {}", bookId, e.getMessage());
            throw new RuntimeException("Failed to sync inventory: " + e.getMessage());
        }
    }
    
    public String addInventory(InventoryDTO inventory) {
        try {
            log.info("Adding inventory for book ID: {}", inventory.getBookId());
            ResponseEntity<String> response = inventoryServiceClient.addInventory(inventory);
            return response.getBody();
        } catch (Exception e) {
            log.error("Error adding inventory for book ID {}: {}", inventory.getBookId(), e.getMessage());
            throw new RuntimeException("Failed to add inventory: " + e.getMessage());
        }
    }
      public String deleteBookStock(Long bookId) {
        try {
            log.info("Deleting inventory for book ID: {}", bookId);
            ResponseEntity<String> response = inventoryServiceClient.deleteBookStock(bookId);
            return response.getBody();
        } catch (Exception e) {
            log.error("Error deleting inventory for book ID {}: {}", bookId, e.getMessage());
            throw new RuntimeException("Failed to delete inventory: " + e.getMessage());
        }
    }
    
    public List<InventoryDTO> getLowStockItems() {
        try {
            log.info("Fetching low stock items");
            ResponseEntity<List<InventoryDTO>> response = inventoryServiceClient.getLowStockItems();
            return response.getBody();
        } catch (Exception e) {
            log.error("Error fetching low stock items: {}", e.getMessage());
            return List.of(); // Return empty list if service is down
        }
    }
    
    public List<InventoryDTO> getOutOfStockItems() {
        try {
            log.info("Fetching out of stock items");
            ResponseEntity<List<InventoryDTO>> response = inventoryServiceClient.getOutOfStockItems();
            return response.getBody();
        } catch (Exception e) {
            log.error("Error fetching out of stock items: {}", e.getMessage());
            return List.of(); // Return empty list if service is down
        }
    }
    
    public boolean isInventoryServiceHealthy() {
        try {
            ResponseEntity<String> response = inventoryServiceClient.healthCheck();
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            log.warn("Inventory service health check failed: {}", e.getMessage());
            return false;
        }
    }
}
