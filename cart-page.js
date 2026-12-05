(() => {
  const cartStore = window.PaulasGardenCart;
  const cartPanel = document.querySelector("#global-cart-panel");
  const cartItems = document.querySelector("#global-cart-items");
  const cartTemplate = document.querySelector("#global-cart-item-template");
  const cartEmpty = document.querySelector("#global-cart-empty");
  const cartTotal = document.querySelector("#global-cart-total");
  const cartStatus = document.querySelector("#global-cart-status");

  const formatPrice = (amount) => `${amount.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} Euro`;

  const renderCart = () => {
    const items = cartStore.getItems();
    cartItems.replaceChildren();

    items.forEach((item) => {
      const fragment = cartTemplate.content.cloneNode(true);
      const cartItem = fragment.querySelector(".offer-cart-item");
      const image = fragment.querySelector("[data-cart-image]");

      cartItem.dataset.cartId = item.id;
      image.src = item.image;
      image.alt = item.alt;
      fragment.querySelector("[data-cart-kind]").textContent = item.kind;
      fragment.querySelector("[data-cart-name]").textContent = item.name;
      fragment.querySelector("[data-cart-price]").textContent = item.priceLabel;
      fragment.querySelector("[data-cart-details]").textContent = item.details || "";
      fragment.querySelector("[data-cart-quantity]").textContent = item.quantity;
      fragment.querySelector("[data-cart-total]").textContent = formatPrice(item.price * item.quantity);

      cartItems.append(fragment);
    });

    cartTotal.textContent = formatPrice(cartStore.getTotal());
    cartPanel.hidden = items.length === 0;
    cartEmpty.hidden = items.length > 0;
  };

  cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;

    const cartItem = button.closest(".offer-cart-item");
    const cartId = cartItem?.dataset.cartId;
    const item = cartStore.getItems().find((entry) => entry.id === cartId);
    if (!item) return;

    const action = button.dataset.cartAction;
    if (action === "increase") cartStore.updateQuantity(cartId, item.quantity + 1);
    if (action === "decrease") cartStore.updateQuantity(cartId, item.quantity - 1);
    if (action === "remove") cartStore.removeItem(cartId);

    cartStatus.textContent = action === "remove"
      ? `${item.name} wurde aus dem Warenkorb entfernt.`
      : "Die Warenkorbmenge wurde aktualisiert.";
  });

  window.addEventListener("paulas-cart-updated", renderCart);
  renderCart();
})();
