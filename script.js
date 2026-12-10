
document.addEventListener("DOMContentLoaded", () => {

    // =====================================================
    // 1. WEBSITE ELEMENTS
    // =====================================================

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

    // Supports either search-field ID.
    const foodSearch =
        document.getElementById("foodSearch") ||
        document.getElementById("menuSearch");

    const menuFilters = document.getElementById("menuFilters");
    const menuGrid = document.getElementById("menuGrid");
    const menuEmptyState = document.getElementById("menuEmptyState");

    const contactWhatsApp = document.getElementById("contactWhatsApp");
    const floatingWhatsApp = document.getElementById("floatingWhatsApp");

    const currentYear = document.getElementById("currentYear");

    // =====================================================
    // 2. WEBSITE SETTINGS
    // =====================================================

    const STORAGE_KEY = "tasteHavenCart";

    const currencyFormatter = new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0
    });

    let cart = [];
    let currentFilter = "all";
    let notificationTimer = null;

    // =====================================================
    // 3. GENERAL HELPERS
    // =====================================================

    function formatPrice(amount) {

        const value = Number(amount);

        return currencyFormatter.format(
            Number.isFinite(value) ? value : 0
        );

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
            notification.setAttribute("aria-live", "polite");

            document.body.appendChild(notification);

        }

        notification.textContent = message;
        notification.classList.add("show");

        clearTimeout(notificationTimer);

        notificationTimer = setTimeout(() => {

            notification.classList.remove("show");

        }, 2800);

    }

    function setButtonDisabled(button, disabled) {

        if (!button) return;

        button.disabled = disabled;

        button.setAttribute(
            "aria-disabled",
            String(disabled)
        );

    }

    // =====================================================
    // 4. CART STORAGE
    // =====================================================

    function saveCart() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(cart)
            );

            return true;

        } catch (error) {

            console.error("Cart storage error:", error);

            showNotification(
                "Your cart could not be saved in this browser."
            );

            return false;

        }

    }

    function loadCart() {

        try {

            const savedCart = localStorage.getItem(STORAGE_KEY);

            if (!savedCart) {

                cart = [];
                return;

            }

            const parsedCart = JSON.parse(savedCart);

            if (!Array.isArray(parsedCart)) {

                cart = [];
                return;

            }

            cart = parsedCart
                .filter(item => {

                    return (
                        item &&
                        typeof item.name === "string" &&
                        item.name.trim() !== "" &&
                        Number.isFinite(Number(item.price)) &&
                        Number(item.price) > 0 &&
                        Number.isInteger(Number(item.quantity)) &&
                        Number(item.quantity) > 0
                    );

                })
                .map(item => ({

                    name: item.name.trim(),
                    price: Number(item.price),
                    image: typeof item.image === "string"
                        ? item.image
                        : "",
                    quantity: Number(item.quantity)

                }));

        } catch (error) {

            console.error("Unable to load saved cart:", error);

            cart = [];

        }

    }

    // =====================================================
    // 5. MOBILE NAVIGATION
    // =====================================================

    function closeMobileNavigation() {

        if (navLinks) {

            navLinks.classList.remove("active");

        }

        if (menuToggle) {

            menuToggle.setAttribute("aria-expanded", "false");

        }

    }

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

            link.addEventListener("click", closeMobileNavigation);

        });

    }

    // =====================================================
    // 6. MENU SEARCH AND FILTERS
    // =====================================================

    function filterMenu() {

        if (!menuGrid) return;

        const searchTerm = foodSearch
            ? foodSearch.value.trim().toLowerCase()
            : "";

        const foodCards = menuGrid.querySelectorAll(".menu-card");

        let visibleCount = 0;

        foodCards.forEach(card => {

            const category = (
                card.dataset.category || ""
            ).toLowerCase();

            const searchableText = (
                card.textContent || ""
            ).toLowerCase();

            const matchesCategory =
                currentFilter === "all" ||
                category === currentFilter;

            const matchesSearch =
                searchableText.includes(searchTerm);

            const shouldShow =
                matchesCategory && matchesSearch;

            card.hidden = !shouldShow;

            if (shouldShow) {

                visibleCount++;

            }

        });

        if (menuEmptyState) {

            menuEmptyState.hidden = visibleCount !== 0;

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
                    item.setAttribute("aria-pressed", "false");

                });

                button.classList.add("active");
                button.setAttribute("aria-pressed", "true");

                filterMenu();

            });

        });

    }

    // =====================================================
    // 7. CATEGORY NAVIGATION
    // =====================================================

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

    // =====================================================
    // 8. GET FOOD DETAILS
    // =====================================================

    function getFoodDetails(button) {

        const card = button.closest(".menu-card");

        if (!card) return null;

        const nameElement = card.querySelector("h3");
        const imageElement = card.querySelector("img");

        const name = (
            button.dataset.food ||
            (nameElement ? nameElement.textContent.trim() : "")
        ).trim();

        const price = Number(button.dataset.price);

        if (
            !name ||
            !Number.isFinite(price) ||
            price <= 0
        ) {

            return null;

        }

        return {

            name,
            price,
            image: imageElement ? imageElement.src : ""

        };

    }

    // =====================================================
    // 9. ADD ITEMS TO CART
    // =====================================================

    function addToCart(food) {

        const existingItem = cart.find(item => {

            return item.name === food.name;

        });

        if (existingItem) {

            // Keep the latest menu price.
            existingItem.price = food.price;
            existingItem.quantity++;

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

    // Supports both button classes.
    document.addEventListener("click", event => {

        const button = event.target.closest(
            ".add-to-cart-btn, .order-button"
        );

        if (!button) return;

        const food = getFoodDetails(button);

        event.preventDefault();

        if (!food) {

            showNotification(
                "This item does not have a valid price."
            );

            return;

        }

        addToCart(food);

    });

    // =====================================================
    // 10. CART CALCULATIONS
    // =====================================================

    function getCartCount() {

        return cart.reduce((total, item) => {

            return total + item.quantity;

        }, 0);

    }

    function getCartTotal() {

        return cart.reduce((total, item) => {

            return total + item.price * item.quantity;

        }, 0);

    }

    // =====================================================
    // 11. UPDATE CART BUTTONS
    // =====================================================

    function updateCartButtons() {

        const count = getCartCount();
        const total = getCartTotal();
        const isEmpty = cart.length === 0;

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

        setButtonDisabled(proceedCheckoutButton, isEmpty);
        setButtonDisabled(clearCartButton, isEmpty);
        setButtonDisabled(checkoutButton, isEmpty);

    }

    // =====================================================
    // 12. DISPLAY CART
    // =====================================================

    function renderCart() {

        updateCartButtons();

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
                                    aria-label="Decrease ${escapeHTML(item.name)} quantity"
                                >−</button>

                                <span aria-live="polite">${item.quantity}</span>

                                <button
                                    type="button"
                                    class="quantity-btn"
                                    data-action="increase"
                                    data-index="${index}"
                                    aria-label="Increase ${escapeHTML(item.name)} quantity"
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

        updateCheckoutSummary();

    }

    // =====================================================
    // 13. CART QUANTITY AND REMOVE BUTTONS
    // =====================================================

    if (cartItems) {

        cartItems.addEventListener("click", event => {

            const button = event.target.closest("[data-action]");

            if (!button) return;

            const index = Number(button.dataset.index);
            const action = button.dataset.action;

            if (
                !Number.isInteger(index) ||
                !cart[index]
            ) {

                return;

            }

            if (action === "increase") {

                cart[index].quantity++;

            } else if (action === "decrease") {

                cart[index].quantity--;

                if (cart[index].quantity <= 0) {

                    cart.splice(index, 1);

                }

            } else if (action === "remove") {

                cart.splice(index, 1);

                showNotification("Item removed from your cart.");

            } else {

                return;

            }

            saveCart();
            renderCart();

        });

    }

    // =====================================================
    // 14. CLEAR CART
    // =====================================================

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

    // =====================================================
    // 15. OPEN AND CLOSE CART
    // =====================================================

    function openCart() {

        closeMobileNavigation();

        if (cartOverlay) {

            cartOverlay.classList.add("active");

        }

        if (cartDrawer) {

            cartDrawer.classList.add("active");

        }

        document.body.classList.add("cart-open");

        if (closeCartButton) {

            closeCartButton.focus();

        }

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

    // =====================================================
    // 16. OPEN AND CLOSE CHECKOUT
    // =====================================================

    function openCheckout() {

        if (cart.length === 0) {

            showNotification(
                "Please add meals to your cart first."
            );

            return;

        }

        closeCart();

        if (checkoutOverlay) {

            checkoutOverlay.classList.add("active");

        }

        document.body.classList.add("checkout-open");

        updateCheckoutSummary();
        updateAddressVisibility();

        if (customerName) {

            customerName.focus();

        }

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

    // =====================================================
    // 17. CHECKOUT ORDER SUMMARY
    // =====================================================

    function updateCheckoutSummary() {

        if (checkoutItems) {

            if (cart.length === 0) {

                checkoutItems.innerHTML = `
                    <p>Your cart is empty.</p>
                `;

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

    // =====================================================
    // 18. DELIVERY AND PICKUP
    // =====================================================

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

    // =====================================================
    // 19. RESTAURANT WHATSAPP NUMBER
    // =====================================================

    function getWhatsAppNumber() {

        const contactLink =
            contactWhatsApp || floatingWhatsApp;

        if (!contactLink) return "";

        const href = contactLink.getAttribute("href") || "";

        const match = href.match(/wa\.me\/(\d+)/i);

        return match ? match[1] : "";

    }

    // =====================================================
    // 20. CUSTOMER ORDER VALIDATION
    // =====================================================

    function validateCustomerDetails() {

        if (!customerName || !customerPhone || !orderType) {

            showNotification(
                "The checkout form is missing required fields."
            );

            return false;

        }

        const name = customerName.value.trim();
        const phone = customerPhone.value.trim();

        if (name.length < 2) {

            showNotification(
                "Please enter your full name."
            );

            customerName.focus();

            return false;

        }

        const digits = phone.replace(/\D/g, "");

        if (digits.length < 10 || digits.length > 15) {

            showNotification(
                "Please enter a valid phone number."
            );

            customerPhone.focus();

            return false;

        }

        if (
            orderType.value.toLowerCase() === "delivery" &&
            (
                !customerAddress ||
                !customerAddress.value.trim() ||
                !customerArea ||
                !customerArea.value.trim()
            )
        ) {

            showNotification(
                "Please enter your delivery address and area."
            );

            if (customerAddress) {

                customerAddress.focus();

            }

            return false;

        }

        return true;

    }

    // =====================================================
    // 21. CREATE WHATSAPP ORDER MESSAGE
    // =====================================================

    function createOrderMessage() {

        const name = customerName.value.trim();
        const phone = customerPhone.value.trim();

        const selectedOrderType = orderType.value;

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

        let message = `Hello Taste Haven!

I would like to place an order.

CUSTOMER DETAILS

Name: ${name}
Phone: ${phone}
Order Type: ${selectedOrderType}`;

        if (isDelivery) {

            message += `

DELIVERY DETAILS

Address: ${address}
Area: ${area}`;

        }

        message += `

ORDER DETAILS`;

        cart.forEach((item, index) => {

            message += `

${index + 1}. ${item.name}
Quantity: ${item.quantity}
Unit Price: ${formatPrice(item.price)}
Subtotal: ${formatPrice(item.price * item.quantity)}`;

        });

        message += `

TOTAL ITEMS: ${getCartCount()}

ORDER TOTAL: ${formatPrice(getCartTotal())}`;

        if (note) {

            message += `

ADDITIONAL NOTE:
${note}`;

        }

        message += `

Please confirm my order and let me know the next steps.

Thank you!`;

        return message;

    }

    // =====================================================
    // 22. SEND ORDER TO WHATSAPP
    // =====================================================

    function sendOrderToWhatsApp(event) {

        event.preventDefault();

        if (cart.length === 0) {

            showNotification("Your cart is empty.");

            return;

        }

        if (!checkoutForm || !checkoutForm.reportValidity()) {

            return;

        }

        if (!validateCustomerDetails()) {

            return;

        }

        const whatsappNumber = getWhatsAppNumber();

        if (!whatsappNumber) {

            showNotification(
                "Please add the restaurant WhatsApp number to your HTML."
            );

            return;

        }

        const message = createOrderMessage();

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        window.open(
            whatsappURL,
            "_blank",
            "noopener,noreferrer"
        );

        closeCheckout();

        showNotification(
            "Your order message is ready in WhatsApp."
        );

    }

    if (checkoutForm) {

        checkoutForm.addEventListener(
            "submit",
            sendOrderToWhatsApp
        );

    }

    // =====================================================
    // 23. COPYRIGHT YEAR
    // =====================================================

    if (currentYear) {

        currentYear.textContent = new Date().getFullYear();

    }

    // =====================================================
    // 24. ESCAPE KEY
    // =====================================================

    document.addEventListener("keydown", event => {

        if (event.key !== "Escape") return;

        closeCart();
        closeCheckout();
        closeMobileNavigation();

    });

    // =====================================================
    // 25. INITIALISE WEBSITE
    // =====================================================

    loadCart();

    renderCart();

    filterMenu();

    updateAddressVisibility();

});
