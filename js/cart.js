const FREE_SHIPPING_THRESHOLD = 500;
const SHIPPING_FEE = 50;

function getCartItems() {
    try {
        const saved = JSON.parse(localStorage.getItem("cart"));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function saveCartItems(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCart(productId, quantity) {
    const qty = quantity && quantity > 0 ? quantity : 1;
    const product = typeof getProductById === "function" ? getProductById(productId) : null;
    if (!product) return;

    const cart = getCartItems();
    const existingItem = cart.find(function (item) {
        return String(item.id) === String(product.id);
    });

    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            quantity: qty
        });
    }

    saveCartItems(cart);
    updateCartCount();
    displayCart();
    showToast(product.name + " added to cart");
}

function removeFromCart(productId) {
    const cart = getCartItems().filter(function (item) {
        return String(item.id) !== String(productId);
    });

    saveCartItems(cart);
    updateCartCount();
    displayCart();
    showToast("Item removed from cart");
}

function updateQuantity(productId, change) {
    const cart = getCartItems();
    const itemIndex = cart.findIndex(function (item) {
        return String(item.id) === String(productId);
    });

    if (itemIndex === -1) return;

    const nextQuantity = (cart[itemIndex].quantity || 1) + change;
    if (nextQuantity <= 0) {
        removeFromCart(productId);
        return;
    }

    cart[itemIndex].quantity = nextQuantity;
    saveCartItems(cart);
    updateCartCount();
    displayCart();
}

function calculateTotal() {
    const cart = getCartItems();
    let subtotal = 0;
    let itemCount = 0;

    cart.forEach(function (item) {
        const qty = item.quantity || 1;
        subtotal += Number(item.price) * qty;
        itemCount += qty;
    });

    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;

    const subtotalEl = document.getElementById("cartSubtotal");
    const shippingEl = document.getElementById("cartShipping");
    const totalEl = document.getElementById("cartTotal");
    const bannerTextEl = document.getElementById("shippingBannerText");

    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    if (shippingEl) shippingEl.textContent = shipping === 0 ? "Free" : formatPrice(shipping);
    if (totalEl) totalEl.textContent = formatPrice(total);

    if (bannerTextEl) {
        if (subtotal >= FREE_SHIPPING_THRESHOLD) {
            bannerTextEl.textContent = "Unlocked! Your order qualifies for free shipping.";
        } else if (subtotal > 0) {
            const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
            bannerTextEl.textContent = "Add " + formatPrice(remaining) + " more for free shipping (orders over " + FREE_SHIPPING_THRESHOLD + " EGP).";
        } else {
            bannerTextEl.textContent = "on orders over " + FREE_SHIPPING_THRESHOLD + " EGP";
        }
    }

    return {
        subtotal: subtotal,
        shipping: shipping,
        total: total,
        itemCount: itemCount
    };
}

function displayCart() {
    const cart = getCartItems();
    const tableWrap = document.getElementById("cartTableWrap");
    const tableBody = document.getElementById("cartTableBody");
    const emptyBox = document.getElementById("emptyCartBox");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (cart.length === 0) {
        if (tableWrap) tableWrap.hidden = true;
        if (emptyBox) emptyBox.hidden = false;
        if (placeOrderBtn) placeOrderBtn.disabled = true;
        calculateTotal();
        return;
    }

    if (tableWrap) tableWrap.hidden = false;
    if (emptyBox) emptyBox.hidden = true;
    if (placeOrderBtn) placeOrderBtn.disabled = false;

    cart.forEach(function (item) {
        const qty = item.quantity || 1;
        const lineTotal = Number(item.price) * qty;
        const detailsUrl = "productDetails.html?id=" + encodeURIComponent(item.id);
        const safeName = escapeProductHtml(item.name);
        const safeImage = escapeProductHtml(item.image || "images/vanilla-dream.jpg");

        const row = document.createElement("tr");
        row.innerHTML =
            '<td>' +
                '<div class="cart-product-cell">' +
                    '<a href="' + detailsUrl + '"><img src="' + safeImage + '" alt="' + safeName + '"></a>' +
                    '<a href="' + detailsUrl + '" class="cart-product-title">' + safeName + "</a>" +
                "</div>" +
            "</td>" +
            '<td class="cart-unit-price" data-label="Price">' + formatPrice(item.price) + "</td>" +
            '<td data-label="Quantity">' +
                '<div class="quantity-stepper">' +
                    '<button type="button" class="qty-decrease" aria-label="Decrease quantity"' + (qty <= 1 ? " disabled" : "") + ">-</button>" +
                    "<span>" + qty + "</span>" +
                    '<button type="button" class="qty-increase" aria-label="Increase quantity">+</button>' +
                "</div>" +
            "</td>" +
            '<td class="cart-line-total" data-label="Total">' + formatPrice(lineTotal) + "</td>" +
            '<td data-label="Remove">' +
                '<button type="button" class="remove-item-btn" aria-label="Remove ' + safeName + '">' +
                    '<i class="fa-regular fa-trash-can"></i>' +
                "</button>" +
            "</td>";

        row.querySelector(".qty-decrease").addEventListener("click", function () {
            updateQuantity(item.id, -1);
        });

        row.querySelector(".qty-increase").addEventListener("click", function () {
            updateQuantity(item.id, 1);
        });

        row.querySelector(".remove-item-btn").addEventListener("click", function () {
            removeFromCart(item.id);
        });

        tableBody.appendChild(row);
    });

    calculateTotal();
}

function prefillCustomerFromSession() {
    const savedSession = localStorage.getItem("session") || sessionStorage.getItem("session");
    if (!savedSession) return;

    try {
        const user = JSON.parse(savedSession);
        const nameInput = document.getElementById("customerName");
        const emailInput = document.getElementById("customerEmail");
        if (nameInput && user.name && !nameInput.value) nameInput.value = user.name;
        if (emailInput && user.email && !emailInput.value) emailInput.value = user.email;
    } catch {
        return;
    }
}

function checkout(event) {
    event.preventDefault();

    const errorBox = document.getElementById("checkoutError");
    const nameInput = document.getElementById("customerName");
    const emailInput = document.getElementById("customerEmail");
    const addressInput = document.getElementById("shippingAddress");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    if (errorBox) {
        errorBox.hidden = true;
        errorBox.textContent = "";
    }

    const cart = getCartItems();
    if (cart.length === 0) {
        if (errorBox) {
            errorBox.textContent = "Your cart is empty. Add at least one candle before placing an order.";
            errorBox.hidden = false;
        }
        return;
    }

    const fullName = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const address = addressInput ? addressInput.value.trim() : "";
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (fullName.length < 3) {
        errorBox.textContent = "Please enter your full name (at least 3 characters).";
        errorBox.hidden = false;
        return;
    }

    if (!emailPattern.test(email)) {
        errorBox.textContent = "Please enter a valid email address.";
        errorBox.hidden = false;
        return;
    }

    if (address.length < 6) {
        errorBox.textContent = "Please enter a complete shipping address.";
        errorBox.hidden = false;
        return;
    }

    const totals = calculateTotal();

    if (placeOrderBtn) {
        placeOrderBtn.disabled = true;
        placeOrderBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Order...';
    }

    setTimeout(function () {
        const orderId = "#" + Math.floor(1025 + Math.random() * 900);
        const orders = JSON.parse(localStorage.getItem("orders")) || [];
        const orderRecord = {
            id: orderId,
            customerName: fullName,
            email: email,
            address: address,
            paymentMethod: "Cash on Delivery",
            items: cart,
            subtotal: totals.subtotal,
            shipping: totals.shipping,
            total: totals.total,
            createdAt: new Date().toISOString()
        };

        orders.unshift(orderRecord);
        localStorage.setItem("orders", JSON.stringify(orders));
        saveCartItems([]);
        updateCartCount();
        displayCart();

        const checkoutForm = document.getElementById("checkoutForm");
        const successBox = document.getElementById("orderSuccessBox");
        const receiptDetails = document.getElementById("orderReceiptDetails");

        if (checkoutForm) checkoutForm.hidden = true;
        if (receiptDetails) {
            receiptDetails.innerHTML =
                "<div><strong>Order ID:</strong> " + escapeProductHtml(orderRecord.id) + "</div>" +
                "<div><strong>Name:</strong> " + escapeProductHtml(orderRecord.customerName) + "</div>" +
                "<div><strong>Address:</strong> " + escapeProductHtml(orderRecord.address) + "</div>" +
                "<div><strong>Payment:</strong> " + escapeProductHtml(orderRecord.paymentMethod) + "</div>" +
                "<div><strong>Total Paid:</strong> " + formatPrice(orderRecord.total) + "</div>";
        }
        if (successBox) successBox.hidden = false;

        if (placeOrderBtn) {
            placeOrderBtn.innerHTML = '<i class="fa-solid fa-cart-shopping"></i> Place Order';
        }

        showToast("Order " + orderId + " placed successfully!");
    }, 550);
}

function renderQuickAddCandles() {
    const grid = document.getElementById("quickAddGrid");
    if (!grid) return;

    const candles = getAllProducts().slice(0, 4);
    grid.innerHTML = "";

    candles.forEach(function (candle) {
        const card = document.createElement("article");
        card.className = "quick-card";
        const safeName = escapeProductHtml(candle.name);
        const safeImage = escapeProductHtml(candle.image || "images/vanilla-dream.jpg");
        const detailsUrl = "productDetails.html?id=" + encodeURIComponent(candle.id);

        card.innerHTML =
            '<a href="' + detailsUrl + '">' +
                '<img src="' + safeImage + '" alt="' + safeName + '" loading="lazy">' +
            "</a>" +
            '<div class="quick-card-body">' +
                '<h3><a href="' + detailsUrl + '">' + safeName + "</a></h3>" +
                "<p>" + formatPrice(candle.price) + "</p>" +
                '<button type="button" class="btn-primary quick-add-btn" data-id="' + escapeProductHtml(candle.id) + '">' +
                    '<i class="fa-solid fa-cart-shopping"></i> Add to Cart' +
                "</button>" +
            "</div>";

        card.querySelector(".quick-add-btn").addEventListener("click", function () {
            addToCart(candle.id, 1);
        });

        grid.appendChild(card);
    });
}

document.addEventListener("DOMContentLoaded", async function () {
    prefillCustomerFromSession();
    displayCart();

    const checkoutForm = document.getElementById("checkoutForm");
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", checkout);
    }

    const newOrderBtn = document.getElementById("placeAnotherOrderBtn");
    if (newOrderBtn) {
        newOrderBtn.addEventListener("click", function () {
            const successBox = document.getElementById("orderSuccessBox");
            if (checkoutForm) {
                checkoutForm.reset();
                prefillCustomerFromSession();
                checkoutForm.hidden = false;
            }
            if (successBox) successBox.hidden = true;
        });
    }

    await loadProducts();
    renderQuickAddCandles();
});
