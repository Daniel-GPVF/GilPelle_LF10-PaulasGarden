(() => {
  const cartStore = window.PaulasGardenCart;
  const cards = document.querySelectorAll(".product-card");
  const dialog = document.querySelector("#offer-dialog");
  const dialogImage = document.querySelector("#offer-dialog-image");
  const dialogTitle = document.querySelector("#offer-dialog-title");
  const dialogDescription = document.querySelector("#offer-dialog-description");
  const dialogPrice = document.querySelector("#offer-dialog-price");
  const quantityInput = document.querySelector("#offer-quantity");
  const cartPanel = document.querySelector("#offer-cart-panel");
  const cartItems = document.querySelector("#offer-cart-items");
  const cartTemplate = document.querySelector("#offer-cart-item-template");
  const cartTotal = document.querySelector("#offer-cart-total");
  const cartStatus = document.querySelector("#offer-cart-status");

  let selectedProduct = null;
  let triggerButton = null;

  const formatPrice = (amount) => `${amount.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} Euro`;

  const getProductFromCard = (card) => {
    const image = card.querySelector(".product-card__image img");

    return {
      id: card.dataset.productId,
      name: card.querySelector("h2").textContent.trim(),
      description: card.querySelector(".product-card__description").textContent.trim(),
      price: Number(card.dataset.price),
      priceLabel: card.querySelector(".product-card__price").textContent.trim(),
      image: image.getAttribute("src"),
      alt: image.getAttribute("alt")
    };
  };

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
  };

  const openProductDialog = (card) => {
    triggerButton = card.querySelector("[data-offer-action='open']");
    selectedProduct = getProductFromCard(card);
    dialogImage.src = selectedProduct.image;
    dialogImage.alt = selectedProduct.alt;
    dialogTitle.textContent = selectedProduct.name;
    dialogDescription.textContent = selectedProduct.description;
    dialogPrice.textContent = selectedProduct.priceLabel;
    quantityInput.value = "1";
    dialog.showModal();
  };

  const addSelectedProductToCart = () => {
    if (!selectedProduct || !quantityInput.reportValidity()) return;

    const quantity = Number(quantityInput.value);
    cartStore.addItem({
      ...selectedProduct,
      id: `offer:${selectedProduct.id}`,
      kind: "Angebot",
      details: selectedProduct.description,
      quantity
    });

    cartStatus.textContent = `${selectedProduct.name} wurde in den Warenkorb gelegt.`;
    dialog.close();
    cartPanel.scrollIntoView({ block: "start" });
  };

  cards.forEach((card) => {
    card.querySelector("[data-offer-action='open']").addEventListener("click", () => openProductDialog(card));
  });

  document.querySelector("#close-offer-dialog").addEventListener("click", () => dialog.close());
  document.querySelector("#cancel-offer-dialog").addEventListener("click", () => dialog.close());
  document.querySelector("#add-offer-to-cart").addEventListener("click", addSelectedProductToCart);
  dialog.addEventListener("close", () => triggerButton?.focus());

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
