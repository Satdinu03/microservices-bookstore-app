package com.cts.controller;

import com.cts.dto.BookDTO;
import com.cts.service.BookService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.test.web.servlet.result.MockMvcResultMatchers;

import java.util.Collections;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(BookController.class)
class BookControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BookService bookService;

    @Test
    @DisplayName("GET /books should return 200 OK")
    void getAllBooks_ReturnsOk() throws Exception {
        Mockito.when(bookService.getAllBooks()).thenReturn(Collections.emptyList());
        mockMvc.perform(MockMvcRequestBuilders.get("/books"))
                .andExpect(status().isOk());
    }
//
//    @Test
//    @DisplayName("POST /books/addbook should return 200 OK")
//    void addBook_ReturnsOk() throws Exception {
//        BookDTO book = new BookDTO();
//        Mockito.when(bookService.addBook(Mockito.any())).thenReturn(book);
//        mockMvc.perform(MockMvcRequestBuilders.post("/books/addbook")
//                .contentType(MediaType.APPLICATION_JSON)
//                .content("{}"))
//                .andExpect(status().isOk());
//    }
}

