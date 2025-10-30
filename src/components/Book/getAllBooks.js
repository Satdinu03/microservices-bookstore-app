import baseBooks from './BooksData';

const LOW_STOCK_THRESHOLD = 5;

const upsertLowStockAlerts = (books) => {
  try {
    const raw = localStorage.getItem('low_stock_alerts');
    const existing = raw ? JSON.parse(raw) : [];
    const existingKeys = new Set(existing.map((a) => `${(a.title||'').trim()}|${(a.author||'').trim()}`));

    const newAlerts = [];
    books.forEach((b) => {
      const stock = Number(b.stockQuantity || 0);
      if (stock > 0 && stock < LOW_STOCK_THRESHOLD) {
        const key = `${(b.title||'').trim()}|${(b.author||'').trim()}`;
        if (!existingKeys.has(key)) {
          newAlerts.push({
            id: `${b.id ?? key}`,
            title: b.title,
            author: b.author,
            stockQuantity: stock,
            image: b.image || '',
            price: b.price || 0,
            createdAt: new Date().toISOString(),
          });
        }
      }
    });

    if (newAlerts.length > 0) {
      const merged = [...existing, ...newAlerts];
      localStorage.setItem('low_stock_alerts', JSON.stringify(merged));
    }
  } catch {}
};

const applyInventoryOverrides = (books) => {
  try {
    const raw = localStorage.getItem('inventory_overrides');
    const overrides = raw ? JSON.parse(raw) : {};
    if (!overrides || typeof overrides !== 'object') return books;
    return books.map((b) => {
      const key = `${(b.title||'').trim()}|${(b.author||'').trim()}`;
      if (Object.prototype.hasOwnProperty.call(overrides, key)) {
        return { ...b, stockQuantity: Number(overrides[key] || 0) };
      }
      return b;
    });
  } catch {
    return books;
  }
};

const getAllBooks = () => {
  try {
    const raw = localStorage.getItem('admin_books');
    const admin = raw ? JSON.parse(raw) : [];
    const map = new Map();
    baseBooks.forEach((b) => {
      const key = `${(b.title||'').trim()}|${(b.author||'').trim()}`;
      map.set(key, b);
    });
    if (Array.isArray(admin)) {
      admin.forEach((b) => {
        const key = `${(b.title||'').trim()}|${(b.author||'').trim()}`;
        map.set(key, b);
      });
    }
    let merged = Array.from(map.values());

    // Apply inventory overrides if any
    merged = applyInventoryOverrides(merged);

    // Update low stock alerts for admin
    upsertLowStockAlerts(merged);

    return merged;
  } catch {
    // Even on fallback, attempt low stock alerts
    try { const applied = applyInventoryOverrides(baseBooks); upsertLowStockAlerts(applied); } catch {}
    return baseBooks;
  }
};

export default getAllBooks; 