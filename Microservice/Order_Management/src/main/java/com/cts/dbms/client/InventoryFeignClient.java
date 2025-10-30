package com.cts.dbms.client;

import com.cts.dbms.dto.OrderItemDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

@FeignClient(name = "digital-bookstore-management-system", url = "http://localhost:9092")
public interface InventoryFeignClient {

    @PostMapping("/inventory/batch-purchase")
    ResponseEntity<String> reduceStockBatch(@RequestBody List<OrderItemDTO> updates);
}
  