(() => {
  const storageKey = "paulas-garden-cart";
  let memoryItems = [];

  const readItems = () => {
    try {
      const storedItems = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(storedItems) ? storedItems : [];
    } catch {
      return memoryItems;
    }
  };

  const saveItems = (items) => {
    memoryItems = items;

    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Der Warenkorb bleibt für den aktuellen Seitenaufruf verfügbar.
    }

    const count = items.reduce((sum, item) => sum + item.quantity, 0);

    document.querySelectorAll("[data-cart-count]").forEach((counter) => {
      counter.textContent = count;
      counter.parentElement?.setAttribute(
        "aria-label",
        count === 0 ? "Warenkorb, leer" : `Warenkorb, ${count} Artikel`
      );
    });

    window.dispatchEvent(new CustomEvent("paulas-cart-updated", { detail: { items } }));
  };

  const addItem = (item) => {
    const items = readItems();
    const existingIndex = items.findIndex((entry) => entry.id === item.id);

    if (existingIndex >= 0) {
      items[existingIndex].quantity += item.quantity;
    } else {
      items.push({ ...item, quantity: Math.max(1, item.quantity) });
    }

    saveItems(items);
  };

  const updateQuantity = (id, quantity) => {
    const items = readItems();
    const item = items.find((entry) => entry.id === id);
    if (!item) return;

    item.quantity = Math.max(1, quantity);
    saveItems(items);
  };

  const removeItem = (id) => {
    saveItems(readItems().filter((item) => item.id !== id));
  };

  window.PaulasGardenCart = {
    addItem,
    getItems: readItems,
    getTotal: () => readItems().reduce((sum, item) => sum + item.price * item.quantity, 0),
    removeItem,
    updateQuantity
  };

  saveItems(readItems());
})();
