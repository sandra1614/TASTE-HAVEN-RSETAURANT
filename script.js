
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. GET WEBSITE ELEMENTS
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
    const continueShoppingButton = document.getElementById("continueShoppingButton");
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

    const contactWhatsApp = document.getElementById("contactWhatsApp");
    const floatingWhatsApp = document.getElementById("floatingWhatsApp");

    const currentYear = document.getElementById("currentYear");

    // ==========================================
    // 2. SETTINGS
    // ==========================================

    const STORAGE_KEY = "tasteHavenCart";

    const currencyFormatter = new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0
    });

    let cart = [];

    let currentFilter = "all";

    // ==========================================
    // 3. GENERAL FUNCTIONS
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

    // ==========================================
    // 4. SAVE CART
    // ==========================================

    function saveCart() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(cart)
            );

        } catch (error) {

            console.error("Unable to save cart:", error);

            showNotification("Unable to save your cart.");

        }

    }

    // ==========================================
    // 5. LOAD SAVED CART
    // ==========================================

    function loadCart() {

        try {

            const savedCart = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            if (Array.isArray(savedCart)) {

                cart = savedCart.filter(item => {

                    return (
                        item &&
                        typeof item.name === "string" &&
                        Number.isFinite(Number(item.price)) &&
                        Number(item.price) > 0 &&
                        Number.isInteger(Number(item.quantity)) &&
                        Number(item.quantity) > 0
                    );

                }).map(item => ({

                    name: item.name,
                    price: Number(item.price),
                    image: typeof item.image === "string" ? item.image : "",
                    quantity: Number(item.quantity)

                }));

            }

        } catch (error) {

            console.error("Unable to load cart:", error);

            cart = [];

        }

    }

    // ==========================================
    // 6. MOBILE NAVIGATION
    // ==========================================

    if (menuToggle && navLinks) {

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("active");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

        });

        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {

                navLinks.classList.remove("active");

                menuToggle.setAttribute("aria-expanded", "false");

            });

        });

    }

    // ==========================================
    // 7. MENU SEARCH AND FILTERING
    // ==========================================

    function filterMenu() {

        if (!menuGrid) return;

        const searchTerm = foodSearch
            ? foodSearch.value.trim().toLowerCase()
            : "";

        // IMPORTANT:
        // The new HTML uses .menu-card, not .food-card.

        const foodCards = menuGrid.querySelectorAll(".menu-card");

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

            const shouldShow =
                matchesCategory && matchesSearch;

            card.style.display = shouldShow ? "" : "none";

            if (shouldShow) {
                visibleCount++;
            }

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

    // ==========================================
    // 8. CATEGORY CARDS
    // ==========================================

    document.querySelectorAll("[data-category-link]").forEach(link => {

        link.addEventListener("click", () => {

            const category = (
                link.dataset.categoryLink || "all"
            ).toLowerCase();

            const matchingButton = document.querySelector(
                `#menuFilters [data-filter="${category}"]`
            );

            if (matchingButton) {

                matchingButton.click();

            }

        });

    });

    // ==========================================
    // 9. GET FOOD DETAILS
    // ==========================================

    function getFoodDetails(button) {

        // The new HTML uses .menu-card.

        const card = button.closest(".menu-card");

        if (!card) return null;

        const nameElement = card.querySelector("h3");

        const imageElement = card.querySelector("img");

        const name =
            button.dataset.food ||
            (nameElement ? nameElement.textContent.trim() : "");

        const price = Number(button.dataset.price);

        // Never allow a zero or invalid price.

        if (
            !name ||
            !Number.isFinite(price) ||
            price <= 0
        ) {

            return null;

        }

        return {

            name: name,
            price: price,
            image: imageElement ? imageElement.src : ""

        };

    }

    // ==========================================
    // 10. ADD ITEMS TO CART
    // ==========================================

    function addToCart(food) {

        const existingItem = cart.find(item => {

            return item.name === food.name;

        });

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

        showNotification(
            food.name + " added to your cart."
        );

    }

    // Event delegation allows all new menu buttons to work.

    document.addEventListener("click", event => {

        const button = event.target.closest(
            ".add-to-cart-btn, .order-button"
        );

        if (!button) return;

        const food = getFoodDetails(button);

        if (!food) {

            showNotification(
                "This item does not have a valid price."
            );

            return;

        }

        event.preventDefault();

        addToCart(food);

    });

    // ==========================================
    // 11. CART CALCULATIONS
    // ==========================================

    function getCartCount() {

        return cart.reduce((total, item) => {

            return total + item.quantity;

        }, 0);

    }

    function getCartTotal() {

        return cart.reduce((total, item) => {

            return total + (item.price * item.quantity);

        }, 0);

    }

    // ==========================================
    // 12. DISPLAY CART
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

        if (mobileCartTotal) {
            mobileCartTotal.textContent = formatPrice(total);
        }

        if (cartSubtotal) {
            cartSubtotal.textContent = formatPrice(total);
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
    // 13. CART QUANTITY BUTTONS
    // ==========================================

    if (cartItems) {

        cartItems.addEventListener("click", event => {

            const button = event.target.closest("[data-action]");

            if (!button) return;

            const index = Number(button.dataset.index);

            const action = button.dataset.action;

            if (!Number.isInteger(index) || !cart[index]) {
                return;
            }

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
    // 14. CLEAR CART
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
    // 15. OPEN AND CLOSE CART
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

        cartOverlay.addEventListener("click", event => {

            if (event.target === cartOverlay) {

                closeCart();

            }

        });

    }

    if (continueShoppingButton) {

        continueShoppingButton.addEventListener("click", closeCart);

    }

    // ==========================================
    // 16. OPEN AND CLOSE CHECKOUT
    // ==========================================

    function openCheckout() {

        if (cart.length === 0) {

            showNotification("Please add meals to your cart first.");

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
    // 17. CHECKOUT SUMMARY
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
    // 18. DELIVERY AND PICKUP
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

        orderType.addEventListener(
            "change",
            updateAddressVisibility
        );

    }

    // ==========================================
    // 19. GET RESTAURANT WHATSAPP NUMBER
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
    // 20. SEND ORDER TO WHATSAPP
    // ==========================================

    function sendOrderToWhatsApp(event) {

        event.preventDefault();

        if (cart.length === 0) {

            showNotification("Your cart is empty.");

            return;

        }

        if (!checkoutForm.reportValidity()) {

            return;

        }

        const name = customerName.value.trim();

        const phone = customerPhone.value.trim();

        const selectedOrderType = orderType.value;

        const isDelivery =
            selectedOrderType.toLowerCase() === "delivery";

        const address = customerAddress.value.trim();

        const area = customerArea.value.trim();

        const note = customerNote.value.trim();

        const whatsappNumber = getWhatsAppNumber();

        if (!whatsappNumber) {

            showNotification(
                "Please add the restaurant WhatsApp number to your HTML."
            );

            return;

        }

        let message = `Hello Taste Haven!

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

        // Keep the customer's cart until the order is confirmed.
        closeCheckout();

    }

    if (checkoutForm) {

        checkoutForm.addEventListener(
            "submit",
            sendOrderToWhatsApp
        );

    }

    // ==========================================
    // 21. AUTOMATIC COPYRIGHT YEAR
    // ==========================================

    if (currentYear) {

        currentYear.textContent = new Date().getFullYear();

    }

    // ==========================================
    // 22. ESCAPE KEY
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
    // 23. INITIALISE WEBSITE
    // ==========================================

    loadCart();

    renderCart();

    filterMenu();

    updateAddressVisibility();

});
