package com.cts.dbms.client;

import com.cts.dbms.dto.BookDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

@FeignClient(name = "AdminService", url = "http://localhost:9091")
public interface AdminServiceClient {
    
    @PostMapping("/books/batch")
    List<BookDTO> getBooksByIds(@RequestBody List<Long> bookIds);
}