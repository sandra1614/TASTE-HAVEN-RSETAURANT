
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 1. ELEMENTS
  // ==========================================

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  const openCartButton = document.getElementById("openCartButton");
  const closeCartButton = document.getElementById("closeCartButton");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartDrawer = document.getElementById("cartDrawer");

  const cartBadge = document.getElementById("cartBadge");
  const mobileCartButton = document.getElementById("mobileCartButton");
  const mobileCartBadge = document.getElementById("mobileCartBadge");
  const mobileCartTotal = document.getElementById("mobileCartTotal");

  const cartItems = document.getElementById("cartItems");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const clearCartButton = document.getElementById("clearCartButton");
  const proceedCheckoutButton = document.getElementById("proceedCheckoutButton");

  const checkoutOverlay = document.getElementById("checkoutOverlay");
  const closeCheckoutButton = document.getElementById("closeCheckoutButton");
  const checkoutForm = document.getElementById("checkoutForm");

  const customerName = document.getElementById("customerName");
  const customerPhone = document.getElementById("customerPhone");
  const orderType = document.getElementById("orderType");
  const addressGroup = document.getElementById("addressGroup");
  const customerAddress = document.getElementById("customerAddress");
  const customerArea = document.getElementById("customerArea");
  const customerNote = document.getElementById("customerNote");

  const checkoutItems = document.getElementById("checkoutItems");
  const checkoutTotal = document.getElementById("checkoutTotal");
  const checkoutButton = document.getElementById("checkoutButton");

  const foodSearch = document.getElementById("foodSearch");
  const menuFilters = document.getElementById("menuFilters");
  const menuGrid = document.getElementById("menuGrid");
  const menuEmptyState = document.getElementById("menuEmptyState");

  const yearElement = document.getElementById("year");
  const contactWhatsApp = document.getElementById("contactWhatsApp");
  const floatingWhatsApp = document.getElementById("floatingWhatsApp");

  // ==========================================
  // 2. SETTINGS
  // ==========================================

  const STORAGE_KEY = "tasteHavenCart";

  const currencyFormatter = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2
  });

  let cart = [];

  // ==========================================
  // 3. GENERAL HELPERS
  // ==========================================

  function formatPrice(amount) {
    return currencyFormatter.format(Number(amount) || 0);
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
      const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };

      return characters[character];
    });
  }

  function showNotification(message) {
    let notification = document.getElementById("siteNotification");

    if (!notification) {
      notification = document.createElement("div");
      notification.id = "siteNotification";
      notification.className = "site-notification";
      notification.setAttribute("role", "status");
      document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(notification.hideTimer);

    notification.hideTimer = setTimeout(() => {
      notification.classList.remove("show");
    }, 2500);
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Unable to save cart:", error);
      showNotification("Your cart could not be saved in this browser.");
    }
  }

  function loadCart() {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      if (Array.isArray(savedCart)) {
        cart = savedCart.filter(item =>
          item &&
          typeof item.name === "string" &&
          Number.isFinite(Number(item.price)) &&
          Number.isFinite(Number(item.quantity)) &&
          Number(item.price) >= 0 &&
          Number.isInteger(Number(item.quantity)) &&
          Number(item.quantity) > 0
        ).map(item => ({
          name: item.name,
          price: Number(item.price),
          image: typeof item.image === "string" ? item.image : "",
          quantity: Number(item.quantity)
        }));
      }
    } catch (error) {
      console.error("Unable to load saved cart:", error);
      cart = [];
    }
  }

  // ==========================================
  // 4. MOBILE NAVIGATION
  // ==========================================

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("active");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ==========================================
  // 5. ORDER NOW BUTTONS
  // ==========================================

  // Buttons that should take customers to the menu.
  document.querySelectorAll(
    '.nav-button, [data-scroll-menu], #orderButton'
  ).forEach(button => {

    button.addEventListener("click", event => {
      const menuSection = document.getElementById("menu");

      if (!menuSection) return;

      event.preventDefault();

      menuSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      if (navLinks) {
        navLinks.classList.remove("active");
      }

      if (menuToggle) {
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });

  });

  // ==========================================
  // 6. MENU SEARCH AND FILTERING
  // ==========================================

  let currentFilter = "all";

  function filterMenu() {
    if (!menuGrid) return;

    const searchTerm = foodSearch
      ? foodSearch.value.trim().toLowerCase()
      : "";

    const foodCards = menuGrid.querySelectorAll(".food-card");

    let visibleCount = 0;

    foodCards.forEach(card => {
      const category = (
        card.dataset.category || ""
      ).toLowerCase();

      const searchableText = card.textContent.toLowerCase();

      const matchesCategory =
        currentFilter === "all" ||
        category === currentFilter;

      const matchesSearch =
        searchableText.includes(searchTerm);

      const shouldShow = matchesCategory && matchesSearch;

      card.style.display = shouldShow ? "" : "none";

      if (shouldShow) visibleCount++;
    });

    if (menuEmptyState) {
      menuEmptyState.style.display =
        visibleCount === 0 ? "block" : "none";
    }
  }

  if (foodSearch) {
    foodSearch.addEventListener("input", filterMenu);
  }

  if (menuFilters) {
    menuFilters.querySelectorAll(".filter-btn").forEach(button => {
      button.addEventListener("click", () => {

        currentFilter = (
          button.dataset.filter || "all"
        ).toLowerCase();

        menuFilters.querySelectorAll(".filter-btn").forEach(item => {
          item.classList.remove("active");
        });

        button.classList.add("active");

        filterMenu();
      });
    });
  }

  document.querySelectorAll("[data-category-link]").forEach(link => {
    link.addEventListener("click", () => {

      const category = (
        link.dataset.categoryLink || "all"
      ).toLowerCase();

      const matchingButton = document.querySelector(
        `.filter-btn[data-filter="${category}"]`
      );

      if (matchingButton) {
        matchingButton.click();
      } else {
        currentFilter = category;
        filterMenu();
      }
    });
  });

  // ==========================================
  // 7. ADD FOOD TO CART
  // ==========================================

  function getFoodDetails(button) {

    const card = button.closest(".food-card");

    if (!card) return null;

    const nameElement = card.querySelector(
      "h3, .food-name, [data-food-name]"
    );

    const imageElement = card.querySelector("img");

    const name =
      button.dataset.food ||
      (nameElement ? nameElement.textContent.trim() : "");

    const price = Number(button.dataset.price);

    if (!name || !Number.isFinite(price) || price < 0) {
      return null;
    }

    return {
      name,
      price,
      image: imageElement ? imageElement.src : ""
    };
  }

  function addToCart(food) {

    const existingItem = cart.find(
      item => item.name === food.name
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        name: food.name,
        price: food.price,
        image: food.image,
        quantity: 1
      });
    }

    saveCart();
    renderCart();

    showNotification(`${food.name} added to your cart.`);
  }

  // IMPORTANT FIX:
  // Supports both .add-to-cart-btn and .order-button.
  // Event delegation also supports menu cards added later.

  document.addEventListener("click", event => {

    const button = event.target.closest(
      ".add-to-cart-btn, .order-button"
    );

    if (!button) return;

    const food = getFoodDetails(button);

    if (!food) {
      showNotification(
        "Unable to add this meal. Please check its name and price."
      );
      return;
    }

    event.preventDefault();

    addToCart(food);
  });

  // ==========================================
  // 8. CART CALCULATIONS
  // ==========================================

  function getCartCount() {
    return cart.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }

  function getCartTotal() {
    return cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  // ==========================================
  // 9. DISPLAY CART
  // ==========================================

  function renderCart() {

    const count = getCartCount();
    const total = getCartTotal();

    if (cartBadge) {
      cartBadge.textContent = count;
    }

    if (mobileCartBadge) {
      mobileCartBadge.textContent = count;
    }

    if (cartSubtotal) {
      cartSubtotal.textContent = formatPrice(total);
    }

    if (mobileCartTotal) {
      mobileCartTotal.textContent = formatPrice(total);
    }

    if (cartItems) {

      if (cart.length === 0) {

        cartItems.innerHTML = `
          <div class="empty-cart">
            <p>Your cart is currently empty.</p>
            <p>Browse our menu and add your favourite meals.</p>
          </div>
        `;

      } else {

        cartItems.innerHTML = cart.map((item, index) => `
          <div class="cart-item">

            <div class="cart-item-details">
              <h4>${escapeHTML(item.name)}</h4>
              <p>${formatPrice(item.price)}</p>

              <div class="cart-quantity">

                <button
                  type="button"
                  class="quantity-btn"
                  data-action="decrease"
                  data-index="${index}"
                  aria-label="Decrease quantity"
                >−</button>

                <span>${item.quantity}</span>

                <button
                  type="button"
                  class="quantity-btn"
                  data-action="increase"
                  data-index="${index}"
                  aria-label="Increase quantity"
                >+</button>

              </div>
            </div>

            <div class="cart-item-total">

              <strong>
                ${formatPrice(item.price * item.quantity)}
              </strong>

              <button
                type="button"
                class="remove-cart-item"
                data-action="remove"
                data-index="${index}"
              >
                Remove
              </button>

            </div>

          </div>
        `).join("");

      }
    }

    if (proceedCheckoutButton) {
      proceedCheckoutButton.disabled = cart.length === 0;
    }

    if (clearCartButton) {
      clearCartButton.disabled = cart.length === 0;
    }

    if (checkoutButton) {
      checkoutButton.disabled = cart.length === 0;
    }

    updateCheckoutSummary();
  }

  // ==========================================
  // 10. CART QUANTITY AND REMOVE BUTTONS
  // ==========================================

  if (cartItems) {

    cartItems.addEventListener("click", event => {

      const button = event.target.closest("[data-action]");

      if (!button) return;

      const index = Number(button.dataset.index);
      const action = button.dataset.action;

      if (!Number.isInteger(index) || !cart[index]) return;

      if (action === "increase") {
        cart[index].quantity += 1;
      }

      if (action === "decrease") {
        cart[index].quantity -= 1;

        if (cart[index].quantity <= 0) {
          cart.splice(index, 1);
        }
      }

      if (action === "remove") {
        cart.splice(index, 1);
      }

      saveCart();
      renderCart();
    });

  }

  // ==========================================
  // 11. CLEAR CART
  // ==========================================

  if (clearCartButton) {

    clearCartButton.addEventListener("click", () => {

      if (cart.length === 0) return;

      const confirmed = window.confirm(
        "Are you sure you want to clear your cart?"
      );

      if (!confirmed) return;

      cart = [];

      saveCart();
      renderCart();

      showNotification("Your cart has been cleared.");
    });

  }

  // ==========================================
  // 12. OPEN AND CLOSE CART
  // ==========================================

  function openCart() {

    if (cartOverlay) {
      cartOverlay.classList.add("active");
    }

    if (cartDrawer) {
      cartDrawer.classList.add("active");
    }

    document.body.classList.add("cart-open");
  }

  function closeCart() {

    if (cartOverlay) {
      cartOverlay.classList.remove("active");
    }

    if (cartDrawer) {
      cartDrawer.classList.remove("active");
    }

    document.body.classList.remove("cart-open");
  }

  if (openCartButton) {
    openCartButton.addEventListener("click", openCart);
  }

  if (mobileCartButton) {
    mobileCartButton.addEventListener("click", openCart);
  }

  if (closeCartButton) {
    closeCartButton.addEventListener("click", closeCart);
  }

  if (cartOverlay) {
    cartOverlay.addEventListener("click", closeCart);
  }

  // ==========================================
  // 13. OPEN AND CLOSE CHECKOUT
  // ==========================================

  function openCheckout() {

    if (cart.length === 0) {
      showNotification("Please add food to your cart first.");
      return;
    }

    closeCart();

    if (checkoutOverlay) {
      checkoutOverlay.classList.add("active");
    }

    document.body.classList.add("checkout-open");

    updateCheckoutSummary();
    updateAddressVisibility();
  }

  function closeCheckout() {

    if (checkoutOverlay) {
      checkoutOverlay.classList.remove("active");
    }

    document.body.classList.remove("checkout-open");
  }

  if (proceedCheckoutButton) {
    proceedCheckoutButton.addEventListener("click", openCheckout);
  }

  if (closeCheckoutButton) {
    closeCheckoutButton.addEventListener("click", closeCheckout);
  }

  if (checkoutOverlay) {

    checkoutOverlay.addEventListener("click", event => {

      if (event.target === checkoutOverlay) {
        closeCheckout();
      }

    });

  }

  // ==========================================
  // 14. CHECKOUT ORDER SUMMARY
  // ==========================================

  function updateCheckoutSummary() {

    if (checkoutItems) {

      if (cart.length === 0) {

        checkoutItems.innerHTML = "<p>Your cart is empty.</p>";

      } else {

        checkoutItems.innerHTML = cart.map(item => `
          <div class="checkout-item">

            <span>
              ${escapeHTML(item.name)} × ${item.quantity}
            </span>

            <strong>
              ${formatPrice(item.price * item.quantity)}
            </strong>

          </div>
        `).join("");

      }
    }

    if (checkoutTotal) {
      checkoutTotal.textContent = formatPrice(getCartTotal());
    }
  }

  // ==========================================
  // 15. DELIVERY OR PICKUP
  // ==========================================

  function updateAddressVisibility() {

    if (!orderType || !addressGroup) return;

    const isDelivery =
      orderType.value.toLowerCase() === "delivery";

    addressGroup.style.display = isDelivery ? "" : "none";

    if (customerAddress) {
      customerAddress.required = isDelivery;
    }

    if (customerArea) {
      customerArea.required = isDelivery;
    }
  }

  if (orderType) {
    orderType.addEventListener("change", updateAddressVisibility);
  }

  // ==========================================
  // 16. GET RESTAURANT WHATSAPP NUMBER
  // ==========================================

  function getWhatsAppNumber() {

    const contactLink =
      contactWhatsApp || floatingWhatsApp;

    if (!contactLink) return "";

    const href = contactLink.getAttribute("href") || "";

    const match = href.match(/wa\.me\/(\d+)/i);

    return match ? match[1] : "";
  }

  // ==========================================
  // 17. SEND ORDER TO WHATSAPP
  // ==========================================

  function sendOrderToWhatsApp(event) {

    event.preventDefault();

    if (cart.length === 0) {
      showNotification("Your cart is empty.");
      return;
    }

    if (!checkoutForm || !checkoutForm.reportValidity()) {
      return;
    }

    const name = customerName
      ? customerName.value.trim()
      : "";

    const phone = customerPhone
      ? customerPhone.value.trim()
      : "";

    const selectedOrderType = orderType
      ? orderType.value
      : "Delivery";

    const isDelivery =
      selectedOrderType.toLowerCase() === "delivery";

    const address = customerAddress
      ? customerAddress.value.trim()
      : "";

    const area = customerArea
      ? customerArea.value.trim()
      : "";

    const note = customerNote
      ? customerNote.value.trim()
      : "";

    const whatsappNumber = getWhatsAppNumber();

    if (!whatsappNumber) {
      showNotification(
        "Please add your restaurant WhatsApp number to the contact link in your HTML."
      );
      return;
    }

    let message = `Hello Taste Haven Restaurant!

I would like to place an order.

CUSTOMER DETAILS
Name: ${name}
Phone: ${phone}
Order Type: ${selectedOrderType}`;

    if (isDelivery) {
      message += `
Delivery Address: ${address}
Area: ${area}`;
    }

    message += `

ORDER DETAILS`;

    cart.forEach((item, index) => {

      message += `
${index + 1}. ${item.name}
Quantity: ${item.quantity}
Price: ${formatPrice(item.price)}
Subtotal: ${formatPrice(item.price * item.quantity)}`;

    });

    message += `

TOTAL: ${formatPrice(getCartTotal())}`;

    if (note) {
      message += `

Additional Note: ${note}`;
    }

    message += `

Please confirm my order. Thank you!`;

    const whatsappURL =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );

    closeCheckout();
  }

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", sendOrderToWhatsApp);
  }

  // ==========================================
  // 18. CONTACT WHATSAPP LINKS
  // ==========================================

  if (contactWhatsApp && !contactWhatsApp.getAttribute("href")) {
    contactWhatsApp.href = "https://wa.me/2347042302823";
  }

  if (floatingWhatsApp && !floatingWhatsApp.getAttribute("href")) {
    floatingWhatsApp.href = "https://wa.me/2347042302823";
  }

  // ==========================================
  // 19. AUTOMATIC COPYRIGHT YEAR
  // ==========================================

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // ==========================================
  // 20. ESCAPE KEY
  // ==========================================

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

      closeCart();
      closeCheckout();

      if (navLinks) {
        navLinks.classList.remove("active");
      }

      if (menuToggle) {
        menuToggle.setAttribute("aria-expanded", "false");
      }

    }

  });

  // ==========================================
  // 21. INITIALISE WEBSITE
  // ==========================================

  loadCart();
  renderCart();
  filterMenu();
  updateAddressVisibility();

});
