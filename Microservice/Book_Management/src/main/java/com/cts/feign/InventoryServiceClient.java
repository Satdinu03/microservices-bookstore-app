package com.cts.feign;

import com.cts.dto.InventoryDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@FeignClient(name = "inventory-service-client", url = "http://localhost:8001")
public interface InventoryServiceClient {
    
    @GetMapping("/inventory/check/{bookId}")
    ResponseEntity<InventoryDTO> checkInventory(@PathVariable("bookId") Long bookId);
    
    @PostMapping("/inventory/sync")
    ResponseEntity<String> syncBookStock(@RequestParam("bookId") Long bookId, 
                                       @RequestParam("stockQuantity") int stockQuantity);
    
    @PostMapping("/inventory/add")
    ResponseEntity<String> addInventory(@RequestBody InventoryDTO inventory);
    
    @DeleteMapping("/inventory/delete")
    ResponseEntity<String> deleteBookStock(@RequestParam("bookId") Long bookId);
    
    @GetMapping("/inventory/low-stock")
    ResponseEntity<List<InventoryDTO>> getLowStockItems();
    
    @GetMapping("/inventory/out-of-stock")
    ResponseEntity<List<InventoryDTO>> getOutOfStockItems();
    
    @GetMapping("/inventory/health")
    ResponseEntity<String> healthCheck();
}
