(() => {
  const cartStore = window.PaulasGardenCart;
  const form = document.querySelector(".gift-form");
  const previewMotif = document.querySelector("#preview-motif");
  const previewImage = document.querySelector("#preview-image");
  const previewRecipient = document.querySelector("#preview-recipient");
  const previewAmount = document.querySelector("#preview-amount");
  const cartPanel = document.querySelector("#cart-panel");
  const cartItemImage = document.querySelector("#cart-item-image");
  const cartItemMotif = document.querySelector("#cart-item-motif");
  const cartItemRecipient = document.querySelector("#cart-item-recipient");
  const cartItemAmount = document.querySelector("#cart-item-amount");
  const cartItemTotal = document.querySelector("#cart-item-total");
  const cartQuantity = document.querySelector("#cart-quantity");
  const cartStatus = document.querySelector("#cart-status");

  const motifOptions = {
    "roses-and-more": {
      label: "Roses and more",
      image: "Assets/Imgs/Rose.jpg"
    },
    flowerpower: {
      label: "Flowerpower",
      image: "Assets/Imgs/Gerbera.jpg"
    },
    "happy-bees": {
      label: "Happy Bees",
      image: "Assets/Imgs/Sommergarten.jpg"
    },
    "spooky-halloween": {
      label: "Spooky Halloween",
      image: "Assets/Imgs/Helloween_Kuerbis.jpg"
    }
  };

  const cart = {
    item: null,
    quantity: 1
  };

  const getSelectedMotif = () => {
    const selected = form.querySelector("input[name='motiv']:checked");
    return motifOptions[selected?.value] || null;
  };

  const getSelectedAmount = () => {
    const selected = form.querySelector("input[name='amount']:checked");
    if (!selected) return null;

    if (selected.value === "custom") {
      const customAmount = form.querySelector("input[name='custom-amount']").value;
      return customAmount ? Number(customAmount) : null;
    }

    return Number(selected.value);
  };

  const syncCustomAmountControl = () => {
    const selected = form.querySelector("input[name='amount']:checked");
    const customAmount = form.querySelector("input[name='custom-amount']");
    const isCustomAmount = selected?.value === "custom";

    customAmount.disabled = !isCustomAmount;
    if (!isCustomAmount) customAmount.value = "";
  };

  const formatAmount = (amount) => {
    if (!amount) return "Wunschbetrag Euro";
    return `${amount.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Euro`;
  };

  const getRecipient = () => form.querySelector("#recipient").value.trim();

  const syncPreview = () => {
    const motif = getSelectedMotif();
    const recipient = getRecipient();
    const amount = getSelectedAmount();

    if (motif) {
      previewImage.src = motif.image;
      previewImage.alt = `Gutscheinmotiv ${motif.label}`;
      previewMotif.textContent = motif.label;
    }

    previewRecipient.textContent = recipient || "Für wen ist der Geschenkgutschein?";
    previewAmount.textContent = formatAmount(amount);
  };

  const renderCart = () => {
    if (!cart.item) return;

    cartItemImage.src = cart.item.motif.image;
    cartItemImage.alt = `Gutscheinmotiv ${cart.item.motif.label}`;
    cartItemMotif.textContent = cart.item.motif.label;
    cartItemRecipient.textContent = cart.item.recipient;
    cartItemAmount.textContent = formatAmount(cart.item.amount);
    cartQuantity.textContent = cart.quantity;
    cartItemTotal.textContent = formatAmount(cart.item.amount * cart.quantity);
  };

  const addToCart = () => {
    if (!form.reportValidity()) return;

    const motif = getSelectedMotif();
    const amount = getSelectedAmount();
    const recipient = getRecipient();

    if (!motif || !amount) return;

    const itemId = `gift:${Date.now()}:${Math.random().toString(36).slice(2)}`;

    cartStore.addItem({
      id: itemId,
      kind: "Geschenkgutschein",
      name: `Geschenkgutschein – ${motif.label}`,
      details: `Für: ${recipient}`,
      price: amount,
      priceLabel: formatAmount(amount),
      image: motif.image,
      alt: `Geschenkgutschein mit Motiv ${motif.label}`,
      quantity: 1
    });

    cart.item = {
      id: itemId,
      motif,
      recipient,
      amount
    };
    cart.quantity = 1;
    renderCart();
    cartPanel.hidden = false;
    cartStatus.textContent = "Der Gutschein wurde in den Warenkorb gelegt.";
    cartPanel.scrollIntoView({ block: "start" });
  };

  document.querySelector("#add-to-cart").addEventListener("click", addToCart);

  const syncForm = () => {
    syncCustomAmountControl();
    syncPreview();
  };

  form.addEventListener("input", syncForm);
  form.addEventListener("change", syncForm);
  form.addEventListener("submit", (event) => event.preventDefault());

  document.querySelectorAll("[data-cart-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!cart.item) return;

      const action = button.dataset.cartAction;
      if (action === "increase") cartStore.updateQuantity(cart.item.id, cart.quantity + 1);
      if (action === "decrease") cartStore.updateQuantity(cart.item.id, cart.quantity - 1);
      if (action === "remove") {
        cartStore.removeItem(cart.item.id);
        cart.item = null;
        cartPanel.hidden = true;
        cartStatus.textContent = "Der Gutschein wurde aus dem Warenkorb entfernt.";
        return;
      }
    });
  });

  window.addEventListener("paulas-cart-updated", () => {
    if (!cart.item) return;

    const sharedItem = cartStore.getItems().find((item) => item.id === cart.item.id);
    if (!sharedItem) return;

    cart.quantity = sharedItem.quantity;
    renderCart();
  });

  syncCustomAmountControl();
  syncPreview();
})();
