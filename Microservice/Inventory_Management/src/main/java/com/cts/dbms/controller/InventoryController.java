package com.cts.dbms.controller;
import com.cts.dbms.dto.OrderItemDTO;
import com.cts.dbms.entity.Inventory;
import com.cts.dbms.service.InventoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventory")
 
@Slf4j
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;    // Called by book service to sync stock
   
    @PostMapping("/sync")
    public ResponseEntity<String> syncBookStock(@RequestParam Long bookId, @RequestParam int stockQuantity) {
        inventoryService.syncBookStock(bookId, stockQuantity);
        return ResponseEntity.ok("Inventory synced for book: " + bookId);
    }
    

    @GetMapping("/low-stock")
    public ResponseEntity<List<Inventory>> getLowStockItems() {
        return ResponseEntity.ok(inventoryService.getLowStockItems());
    }

    @GetMapping("/out-of-stock")
    public ResponseEntity<List<Inventory>> getOutOfStockItems() {
        return ResponseEntity.ok(inventoryService.getOutOfStockItems());
    }    
    
    
    @DeleteMapping("/delete")
    public ResponseEntity<String> deleteBookStock(@RequestParam Long bookId) {
        inventoryService.deleteBookStock(bookId);
        return ResponseEntity.ok("Inventory deleted for book: " + bookId);
    }
    
    @DeleteMapping("/delete-by-id/{inventoryId}")
    public ResponseEntity<String> deleteByInventoryId(@PathVariable Long inventoryId) {
        inventoryService.deleteByInventoryId(inventoryId);
        return ResponseEntity.ok("Inventory deleted with ID: " + inventoryId);
    }
    
    
    

//    @PostMapping("/purchase")
//    public ResponseEntity<String> reduceStockOnPurchase(@RequestBody OrderDTO orderDTO) {
//        try {
//            inventoryService.reduceStockOnPurchase(orderDTO);
//            return ResponseEntity.ok("Stock reduced successfully for book: " + orderDTO.getBookId());
//        } catch (RuntimeException e) {
//            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
//        }
//    }
    
    
    @PostMapping("/batch-purchase")
    public ResponseEntity<String> reduceStockBatch(@RequestBody List<OrderItemDTO> items) {
        try {
            inventoryService.reduceStockOnPurchase(items);
            return ResponseEntity.ok("Inventory updated for all items.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Inventory update failed: " + e.getMessage());
        }
    }    
    
    @PostMapping("/add")
    public ResponseEntity<Inventory> addInventory(@RequestBody Inventory inventory) {
        try {
            Inventory savedInventory = inventoryService.addInventory(inventory);
            return ResponseEntity.ok(savedInventory); // Return the created inventory with inventoryId
        } catch (Exception e) {
            log.error("Error adding inventory: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }   
    
    
    @GetMapping("/check/{bookId}")
    public ResponseEntity<Inventory> checkInventory(@PathVariable Long bookId) {
        try {
            Inventory inventory = inventoryService.getInventoryByBookId(bookId);
            return ResponseEntity.ok(inventory);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/inventory-id/{bookId}")
    public ResponseEntity<Long> getInventoryIdByBookId(@PathVariable Long bookId) {
        try {
            Inventory inventory = inventoryService.getInventoryByBookId(bookId);
            return ResponseEntity.ok(inventory.getId());
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> healthCheck() {
        return ResponseEntity.ok("Inventory service is running");
    }

   
    @PostMapping("/create")
    public ResponseEntity<Long> createInventory(@RequestParam int quantity) {
        Inventory inventory = new Inventory();
        inventory.setQuantity(quantity);
        inventory.setBookId(null); // Book ID will be set later
        Inventory saved = inventoryService.saveInventory(inventory);
        return ResponseEntity.ok(saved.getId());
    }   
    
    
    @PutMapping("/update-book-id/{inventoryId}")
    public ResponseEntity<String> updateInventoryBookId(@PathVariable Long inventoryId, @RequestParam Long bookId) {
        inventoryService.updateInventoryBookId(inventoryId, bookId);
        return ResponseEntity.ok("Inventory updated with book ID: " + bookId);
    }

}
