export const decrementStockForOrder = async (orderItems = []) => {
  try {
    // Build a map of decrements by key (title|author)
    const decrements = new Map();
    orderItems.forEach((item) => {
      const title = (item.productName || '').trim();
      const author = (item.author || '').trim();
      if (!title) return;
      const key = `${title}|${author}`;
      const qty = Number(item.quantity || 0);
      if (qty > 0) {
        decrements.set(key, (decrements.get(key) || 0) + qty);
      }
    });

    if (decrements.size === 0) return;

    // Read existing overrides
    const raw = localStorage.getItem('inventory_overrides');
    const overrides = raw ? JSON.parse(raw) : {};

    // We also want current stock baseline; read merged books via getAllBooks lazily to infer baseline where override missing
    let baseline = {};
    try {
      const { default: getAllBooks } = await import('./getAllBooks');
      const books = getAllBooks();
      books.forEach((b) => {
        const key = `${(b.title||'').trim()}|${(b.author||'').trim()}`;
        baseline[key] = Number(b.stockQuantity || 0);
      });
    } catch {}

    // Apply decrements
    decrements.forEach((decQty, key) => {
      const current = Object.prototype.hasOwnProperty.call(overrides, key)
        ? Number(overrides[key] || 0)
        : (Number(baseline[key] || 0));
      const next = Math.max(0, current - decQty);
      overrides[key] = next;
    });

    localStorage.setItem('inventory_overrides', JSON.stringify(overrides));
  } catch {}
}; 