package com.cts.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "INVENTORY-MANAGEMENT")
public interface InventoryFeignClient {
    @PostMapping("/inventory/sync")
    String syncBookStock(@RequestParam("bookId") Long bookId, @RequestParam("stockQuantity") int stockQuantity);

    @PostMapping("/inventory/create")
    Long createInventory(@RequestParam("quantity") int quantity);
    
    @PutMapping("/inventory/update-book-id/{inventoryId}")
    String updateInventoryBookId(@PathVariable("inventoryId") Long inventoryId, @RequestParam("bookId") Long bookId);
      @GetMapping("/inventory/inventory-id/{bookId}")
    Long getInventoryIdByBookId(@PathVariable("bookId") Long bookId);
}
