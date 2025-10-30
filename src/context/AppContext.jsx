// Global state management context for the application
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import bookService from '../services/bookService';
import inventoryService from '../services/inventoryService';

// Initial state
const initialState = {
  books: [],
  lowStockAlerts: [],
  bookInventoryMap: new Map(),
  loading: false,
  error: null,
  lastUpdated: null,
};

// Action types
const ActionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_BOOKS: 'SET_BOOKS',
  ADD_BOOK: 'ADD_BOOK',
  UPDATE_BOOK: 'UPDATE_BOOK',
  DELETE_BOOK: 'DELETE_BOOK',
  SET_LOW_STOCK_ALERTS: 'SET_LOW_STOCK_ALERTS',
  SET_BOOK_INVENTORY_MAP: 'SET_BOOK_INVENTORY_MAP',
  UPDATE_INVENTORY: 'UPDATE_INVENTORY',
  REFRESH_DATA: 'REFRESH_DATA',
};

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    case ActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
      
    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
      
    case ActionTypes.SET_BOOKS:
      return { 
        ...state, 
        books: action.payload, 
        lastUpdated: new Date().toISOString(),
        loading: false,
        error: null 
      };
      
    case ActionTypes.ADD_BOOK:
      return {
        ...state,
        books: [...state.books, action.payload],
        lastUpdated: new Date().toISOString(),
      };
      
    case ActionTypes.UPDATE_BOOK:
      return {
        ...state,
        books: state.books.map(book => 
          book.id === action.payload.id ? action.payload : book
        ),
        lastUpdated: new Date().toISOString(),
      };
      
    case ActionTypes.DELETE_BOOK:
      const newBookInventoryMap = new Map(state.bookInventoryMap);
      newBookInventoryMap.delete(action.payload.toString());
      return {
        ...state,
        books: state.books.filter(book => book.id !== action.payload),
        bookInventoryMap: newBookInventoryMap,
        lastUpdated: new Date().toISOString(),
      };
      
    case ActionTypes.SET_LOW_STOCK_ALERTS:
      return { ...state, lowStockAlerts: action.payload };
      
    case ActionTypes.SET_BOOK_INVENTORY_MAP:
      return { ...state, bookInventoryMap: action.payload };
      
    case ActionTypes.UPDATE_INVENTORY:
      const updatedInventoryMap = new Map(state.bookInventoryMap);
      updatedInventoryMap.set(action.payload.bookId, action.payload.inventory);
      return {
        ...state,
        bookInventoryMap: updatedInventoryMap,
        lastUpdated: new Date().toISOString(),
      };
      
    case ActionTypes.REFRESH_DATA:
      return { ...state, lastUpdated: new Date().toISOString() };
      
    default:
      return state;
  }
};

// Create contexts
const AppContext = createContext();
const AppDispatchContext = createContext();

// Context provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Actions
  const actions = {
    // Fetch all data
    fetchAllData: useCallback(async (showNotification = false) => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        
        // Fetch books
        const booksData = await bookService.getAllBooks();
        dispatch({ type: ActionTypes.SET_BOOKS, payload: booksData });
        
        // Fetch low stock alerts
        try {
          const lowStockItems = await inventoryService.getLowStockItems();
          dispatch({ type: ActionTypes.SET_LOW_STOCK_ALERTS, payload: lowStockItems });
        } catch (error) {
          console.warn('Could not fetch low stock items:', error);
          dispatch({ type: ActionTypes.SET_LOW_STOCK_ALERTS, payload: [] });
        }
        
        // Create inventory map for quick lookup
        const inventoryMap = new Map();
        for (const book of booksData) {
          try {
            const inventory = await inventoryService.checkInventory(book.id.toString());
            if (inventory) {
              inventoryMap.set(book.id.toString(), inventory);
            }
          } catch (error) {
            console.warn(`No inventory found for book ID: ${book.id}`);
          }
        }
        dispatch({ type: ActionTypes.SET_BOOK_INVENTORY_MAP, payload: inventoryMap });
        
      } catch (error) {
        console.error('Error fetching data:', error);
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
      }
    }, []),    // Add book
    addBook: useCallback(async (bookData) => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        const newBook = await bookService.addBook(bookData);
        dispatch({ type: ActionTypes.ADD_BOOK, payload: newBook });
        
        return newBook;
      } catch (error) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
        throw error;
      } finally {
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      }
    }, []),    // Update book
    updateBook: useCallback(async (id, bookData) => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        const updatedBook = await bookService.updateBook(id, bookData);
        dispatch({ type: ActionTypes.UPDATE_BOOK, payload: updatedBook });
        
        return updatedBook;
      } catch (error) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
        throw error;
      } finally {
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      }
    }, []),    // Delete book
    deleteBook: useCallback(async (id) => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        await bookService.deleteBook(id);
        dispatch({ type: ActionTypes.DELETE_BOOK, payload: id });
        
      } catch (error) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
        throw error;
      } finally {
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      }
    }, []),

    // Update inventory
    updateInventory: useCallback(async (bookId, quantity) => {
      try {
        const inventory = await inventoryService.updateInventory(bookId, quantity);
        dispatch({ 
          type: ActionTypes.UPDATE_INVENTORY, 
          payload: { bookId: bookId.toString(), inventory } 
        });
        
        // Refresh low stock alerts
        const lowStockItems = await inventoryService.getLowStockItems();
        dispatch({ type: ActionTypes.SET_LOW_STOCK_ALERTS, payload: lowStockItems });
        
        return inventory;
      } catch (error) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
        throw error;
      }
    }, []),

    // Refresh inventory data only
    refreshInventoryData: useCallback(async () => {
      try {
        // Fetch low stock alerts
        const lowStockItems = await inventoryService.getLowStockItems();
        dispatch({ type: ActionTypes.SET_LOW_STOCK_ALERTS, payload: lowStockItems });
        
        // Update inventory map
        const inventoryMap = new Map();
        for (const book of state.books) {
          try {
            const inventory = await inventoryService.checkInventory(book.id.toString());
            if (inventory) {
              inventoryMap.set(book.id.toString(), inventory);
            }
          } catch (error) {
            console.warn(`No inventory found for book ID: ${book.id}`);
          }
        }
        dispatch({ type: ActionTypes.SET_BOOK_INVENTORY_MAP, payload: inventoryMap });
        
      } catch (error) {
        console.warn('Error refreshing inventory data:', error);
      }
    }, [state.books]),    // Force refresh all data
    refreshAllData: useCallback(() => {
      // This will be defined after the actions object is created
    }, []),

    // Clear error
    clearError: useCallback(() => {
      dispatch({ type: ActionTypes.SET_ERROR, payload: null });
    }, []),
  };

  return (
    <AppContext.Provider value={state}>
      <AppDispatchContext.Provider value={actions}>
        {children}
      </AppDispatchContext.Provider>
    </AppContext.Provider>
  );
};

// Custom hooks
export const useAppState = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
};

export const useAppActions = () => {
  const context = useContext(AppDispatchContext);
  if (!context) {
    throw new Error('useAppActions must be used within an AppProvider');
  }
  return context;
};

// Combined hook for convenience
export const useApp = () => {
  return {
    state: useAppState(),
    actions: useAppActions(),
  };
};
