package com.cts.dbms.service;

import com.cts.dbms.dto.BookDTO;
import com.cts.dbms.dto.OrderItemDTO;
import com.cts.dbms.entity.Inventory;
import com.cts.dbms.repository.BookFeignClient;
import com.cts.dbms.repository.InventoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock
    private InventoryRepository inventoryRepository;

    @Mock
    private BookFeignClient bookFeignClient;

    @InjectMocks
    private InventoryService inventoryService;

    private Inventory testInventory;
    private BookDTO testBook;
    private OrderItemDTO testOrderItem;

    @BeforeEach
    void setUp() {
        testInventory = Inventory.builder()
                .id(1L)
                .bookId(100L)
                .quantity(10)
                .build();

        testBook = BookDTO.builder()
                .id(100L)
                .name("Test Book")
                .author("Test Author")
                .price(29.99)
                .genre("Fiction")
                .description("Test Description")
                .build();

        testOrderItem = new OrderItemDTO("100", 3);
    }

    @Test
    void syncBookStock_NewInventory_ShouldCreateAndSave() {
        Long bookId = 100L;
        int stockQuantity = 15;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.empty());
        when(inventoryRepository.save(any(Inventory.class))).thenReturn(testInventory);

        inventoryService.syncBookStock(bookId, stockQuantity);

        verify(inventoryRepository).save(argThat(inventory -> 
            inventory.getBookId().equals(bookId) && inventory.getQuantity() == stockQuantity));
    }

    @Test
    void syncBookStock_ExistingInventory_ShouldUpdateQuantity() {
        Long bookId = 100L;
        int stockQuantity = 20;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.of(testInventory));

        inventoryService.syncBookStock(bookId, stockQuantity);

        verify(inventoryRepository).save(argThat(inventory -> 
            inventory.getQuantity() == stockQuantity));
    }

    @Test
    void trackStockLevels_LowStock_ShouldSendAlert() {
        Long bookId = 100L;
        Inventory lowStockInventory = Inventory.builder()
                .bookId(bookId)
                .quantity(3)
                .build();
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.of(lowStockInventory));
        when(bookFeignClient.getBookById(bookId.toString())).thenReturn(testBook);

        inventoryService.trackStockLevels(bookId);

        verify(bookFeignClient).getBookById(bookId.toString());
    }

    @Test
    void trackStockLevels_SufficientStock_ShouldNotSendAlert() {
        Long bookId = 100L;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.of(testInventory));

        inventoryService.trackStockLevels(bookId);

        verify(bookFeignClient, never()).getBookById(anyString());
    }

    @Test
    void trackStockLevels_InventoryNotFound_ShouldNotSendAlert() {
        Long bookId = 100L;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.empty());

        inventoryService.trackStockLevels(bookId);

        verify(bookFeignClient, never()).getBookById(anyString());
    }

    @Test
    void trackStockLevels_FeignClientException_ShouldHandleGracefully() {
        Long bookId = 100L;
        Inventory lowStockInventory = Inventory.builder()
                .bookId(bookId)
                .quantity(3)
                .build();
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.of(lowStockInventory));
        when(bookFeignClient.getBookById(bookId.toString())).thenThrow(new RuntimeException("Service unavailable"));

        assertDoesNotThrow(() -> inventoryService.trackStockLevels(bookId));
    }

    @Test
    void getLowStockItems_ShouldReturnLowStockItems() {
        List<Inventory> lowStockItems = Arrays.asList(testInventory);
        when(inventoryRepository.findByQuantityLessThanEqual(5)).thenReturn(lowStockItems);

        List<Inventory> result = inventoryService.getLowStockItems();

        assertEquals(lowStockItems, result);
    }

    @Test
    void getOutOfStockItems_ShouldReturnOutOfStockItems() {
        List<Inventory> outOfStockItems = Arrays.asList(testInventory);
        when(inventoryRepository.findOutOfStockItems()).thenReturn(outOfStockItems);

        List<Inventory> result = inventoryService.getOutOfStockItems();

        assertEquals(outOfStockItems, result);
    }

    @Test
    void deleteBookStock_ExistingInventory_ShouldDelete() {
        Long bookId = 100L;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.of(testInventory));

        inventoryService.deleteBookStock(bookId);

        verify(inventoryRepository).delete(testInventory);
    }

    @Test
    void deleteBookStock_NonExistingInventory_ShouldNotDelete() {
        Long bookId = 100L;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.empty());

        inventoryService.deleteBookStock(bookId);

        verify(inventoryRepository, never()).delete(any());
    }

    @Test
    void deleteByInventoryId_ShouldCallRepositoryDelete() {
        Long inventoryId = 1L;

        inventoryService.deleteByInventoryId(inventoryId);

        verify(inventoryRepository).deleteById(inventoryId);
    }

    @Test
    void reduceStockOnPurchase_ValidOrder_ShouldReduceStock() {
        List<OrderItemDTO> orderItems = Arrays.asList(testOrderItem);
        when(inventoryRepository.findAll()).thenReturn(Arrays.asList(testInventory));

        inventoryService.reduceStockOnPurchase(orderItems);

        verify(inventoryRepository).save(argThat(inventory -> 
            inventory.getQuantity() == 7));
    }

    @Test
    void reduceStockOnPurchase_InsufficientStock_ShouldThrowException() {
        OrderItemDTO largeOrderItem = new OrderItemDTO("100", 15);
        List<OrderItemDTO> orderItems = Arrays.asList(largeOrderItem);
        when(inventoryRepository.findAll()).thenReturn(Arrays.asList(testInventory));

        RuntimeException exception = assertThrows(RuntimeException.class, 
            () -> inventoryService.reduceStockOnPurchase(orderItems));
        assertEquals("Not enough stock for book: 100", exception.getMessage());
    }

    @Test
    void reduceStockOnPurchase_BookNotFound_ShouldThrowException() {
        List<OrderItemDTO> orderItems = Arrays.asList(testOrderItem);
        when(inventoryRepository.findAll()).thenReturn(Collections.emptyList());

        RuntimeException exception = assertThrows(RuntimeException.class, 
            () -> inventoryService.reduceStockOnPurchase(orderItems));
        assertEquals("Book not found in inventory: 100", exception.getMessage());
    }

    @Test
    void reduceStockOnPurchase_WithDuplicates_ShouldCleanupAndReduce() {
        Inventory duplicate = Inventory.builder()
                .id(2L)
                .bookId(100L)
                .quantity(5)
                .build();
        List<OrderItemDTO> orderItems = Arrays.asList(testOrderItem);
        when(inventoryRepository.findAll()).thenReturn(Arrays.asList(testInventory, duplicate));

        inventoryService.reduceStockOnPurchase(orderItems);

        verify(inventoryRepository).delete(duplicate);
        verify(inventoryRepository).save(argThat(inventory -> 
            inventory.getQuantity() == 7));
    }

    @Test
    void addInventory_ShouldSaveAndReturn() {
        when(inventoryRepository.save(testInventory)).thenReturn(testInventory);

        Inventory result = inventoryService.addInventory(testInventory);

        assertEquals(testInventory, result);
        verify(inventoryRepository).save(testInventory);
    }

    @Test
    void getInventoryByBookId_ExistingBook_ShouldReturnInventory() {
        Long bookId = 100L;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.of(testInventory));

        Inventory result = inventoryService.getInventoryByBookId(bookId);

        assertEquals(testInventory, result);
    }

    @Test
    void getInventoryByBookId_NonExistingBook_ShouldThrowException() {
        Long bookId = 100L;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, 
            () -> inventoryService.getInventoryByBookId(bookId));
        assertEquals("Book not found in inventory", exception.getMessage());
    }

    @Test
    void saveInventory_ShouldSaveAndReturn() {
        when(inventoryRepository.save(testInventory)).thenReturn(testInventory);

        Inventory result = inventoryService.saveInventory(testInventory);

        assertEquals(testInventory, result);
        verify(inventoryRepository).save(testInventory);
    }

    @Test
    void updateInventoryBookId_ExistingInventory_ShouldUpdate() {
        Long inventoryId = 1L;
        Long newBookId = 200L;
        when(inventoryRepository.findById(inventoryId)).thenReturn(Optional.of(testInventory));

        inventoryService.updateInventoryBookId(inventoryId, newBookId);

        verify(inventoryRepository).save(argThat(inventory -> 
            inventory.getBookId().equals(newBookId)));
    }

    @Test
    void updateInventoryBookId_NonExistingInventory_ShouldNotUpdate() {
        Long inventoryId = 1L;
        Long newBookId = 200L;
        when(inventoryRepository.findById(inventoryId)).thenReturn(Optional.empty());

        inventoryService.updateInventoryBookId(inventoryId, newBookId);

        verify(inventoryRepository, never()).save(any());
    }

    @Test
    void reduceStockOnPurchase_MultipleItems_ShouldProcessAll() {
        OrderItemDTO orderItem1 = new OrderItemDTO("100", 2);
        OrderItemDTO orderItem2 = new OrderItemDTO("101", 1);
        Inventory inventory2 = Inventory.builder()
                .id(2L)
                .bookId(101L)
                .quantity(8)
                .build();
        
        List<OrderItemDTO> orderItems = Arrays.asList(orderItem1, orderItem2);
        when(inventoryRepository.findAll()).thenReturn(Arrays.asList(testInventory, inventory2));

        inventoryService.reduceStockOnPurchase(orderItems);

        verify(inventoryRepository, times(2)).save(any(Inventory.class));
    }

    @Test
    void syncBookStock_ZeroQuantity_ShouldSetToZero() {
        Long bookId = 100L;
        int stockQuantity = 0;
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.of(testInventory));

        inventoryService.syncBookStock(bookId, stockQuantity);

        verify(inventoryRepository).save(argThat(inventory -> 
            inventory.getQuantity() == 0));
    }

    @Test
    void trackStockLevels_ExactThreshold_ShouldSendAlert() {
        Long bookId = 100L;
        Inventory thresholdInventory = Inventory.builder()
                .bookId(bookId)
                .quantity(5)
                .build();
        when(inventoryRepository.findByBookId(bookId)).thenReturn(Optional.of(thresholdInventory));
        when(bookFeignClient.getBookById(bookId.toString())).thenReturn(testBook);

        inventoryService.trackStockLevels(bookId);

        verify(bookFeignClient).getBookById(bookId.toString());
    }

    @Test
    void reduceStockOnPurchase_ExactStockMatch_ShouldSetToZero() {
        OrderItemDTO exactOrderItem = new OrderItemDTO("100", 10);
        List<OrderItemDTO> orderItems = Arrays.asList(exactOrderItem);
        when(inventoryRepository.findAll()).thenReturn(Arrays.asList(testInventory));

        inventoryService.reduceStockOnPurchase(orderItems);

        verify(inventoryRepository).save(argThat(inventory -> 
            inventory.getQuantity() == 0));
    }

    @Test
    void getLowStockItems_EmptyResult_ShouldReturnEmptyList() {
        when(inventoryRepository.findByQuantityLessThanEqual(5)).thenReturn(Collections.emptyList());

        List<Inventory> result = inventoryService.getLowStockItems();

        assertTrue(result.isEmpty());
    }

    @Test
    void getOutOfStockItems_EmptyResult_ShouldReturnEmptyList() {
        when(inventoryRepository.findOutOfStockItems()).thenReturn(Collections.emptyList());

        List<Inventory> result = inventoryService.getOutOfStockItems();

        assertTrue(result.isEmpty());
    }
}