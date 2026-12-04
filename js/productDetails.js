let selectedQuantity = 1;

async function showProductDetail() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");
    const detailContainer = document.getElementById("productDetailContainer");
    const notFoundBox = document.getElementById("notFoundBox");
    const loadError = document.getElementById("productLoadError");
    const breadcrumbName = document.getElementById("breadcrumbProductName");

    if (!detailContainer) return;

    try {
        await loadProducts();
    } catch (error) {
        detailContainer.hidden = true;
        if (loadError) {
            loadError.textContent = error.message;
            loadError.hidden = false;
        }
        return;
    }
    if (loadError) loadError.hidden = true;

    const candle = productId ? getProductById(productId) : null;

    if (!candle) {
        detailContainer.hidden = true;
        if (notFoundBox) notFoundBox.hidden = false;
        if (breadcrumbName) breadcrumbName.textContent = "Candle Not Found";
        return;
    }

    if (notFoundBox) notFoundBox.hidden = true;
    detailContainer.hidden = false;

    document.title = candle.name + " | Glow & Glow Candle Store";
    if (breadcrumbName) breadcrumbName.textContent = candle.name;

    const name = escapeProductHtml(candle.name);
    const category = escapeProductHtml(candle.category);
    const image = escapeProductHtml(candle.image);
    const rating = Number(candle.rating).toFixed(1);
    const description = escapeProductHtml(candle.description);
    const scentNotes = escapeProductHtml(candle.scentNotes);
    const burnTime = escapeProductHtml(candle.burnTime);
    const weight = escapeProductHtml(candle.weight);
    const waxType = escapeProductHtml(candle.waxType);
    const stock = Number(candle.stock);

    let stockClass = "in-stock";
    let stockText = "In Stock (" + stock + " left)";
    if (stock <= 0) {
        stockClass = "out-of-stock";
        stockText = "Out of Stock";
    } else if (stock <= 8) {
        stockClass = "low-stock";
        stockText = "Low Stock (" + stock + " left)";
    }

    const priceLabel = typeof formatPrice === "function"
        ? formatPrice(candle.price)
        : Number(candle.price).toFixed(2) + " EGP";

    detailContainer.innerHTML =
        '<div class="detail-image-wrap">' +
            '<img src="' + image + '" alt="' + name + ' scented candle">' +
        "</div>" +
        '<div class="detail-content">' +
            '<span class="detail-category-badge">' + category + "</span>" +
            '<h1 class="detail-title">' + name + "</h1>" +
            '<div class="detail-meta-row">' +
                '<span class="detail-rating">' +
                    '<i class="fa-solid fa-star"></i> ' + rating + " / 5.0" +
                "</span>" +
                '<span class="stock-badge ' + stockClass + '">' + stockText + "</span>" +
            "</div>" +
            '<p class="detail-price">' + priceLabel + "</p>" +
            '<p class="detail-description">' + description + "</p>" +
            '<div class="specs-grid">' +
                '<div class="spec-item">' +
                    '<span class="spec-label">Scent Notes</span>' +
                    '<span class="spec-value">' + scentNotes + "</span>" +
                "</div>" +
                '<div class="spec-item">' +
                    '<span class="spec-label">Burn Time</span>' +
                    '<span class="spec-value">' + burnTime + "</span>" +
                "</div>" +
                '<div class="spec-item">' +
                    '<span class="spec-label">Net Weight</span>' +
                    '<span class="spec-value">' + weight + "</span>" +
                "</div>" +
                '<div class="spec-item">' +
                    '<span class="spec-label">Wax Blend</span>' +
                    '<span class="spec-value">' + waxType + "</span>" +
                "</div>" +
            "</div>" +
            '<div class="purchase-row">' +
                '<div class="quantity-stepper" aria-label="Quantity selector">' +
                    '<button type="button" id="decreaseQtyBtn" aria-label="Decrease quantity">-</button>' +
                    '<span id="quantityValue">1</span>' +
                    '<button type="button" id="increaseQtyBtn" aria-label="Increase quantity">+</button>' +
                "</div>" +
                '<button type="button" id="detailAddToCartBtn" class="btn-primary detail-add-btn"' +
                    (candle.stock <= 0 ? " disabled" : "") + ">" +
                    '<i class="fa-solid fa-cart-shopping"></i> Add to Cart' +
                "</button>" +
                '<a href="product.html" class="back-link-btn">' +
                    '<i class="fa-solid fa-arrow-left"></i> Back to Products' +
                "</a>" +
            "</div>" +
        "</div>";

    setupQuantityControls(candle);
    renderRelatedProducts(candle);
}

function setupQuantityControls(candle) {
    selectedQuantity = 1;
    const qtyDisplay = document.getElementById("quantityValue");
    const decreaseBtn = document.getElementById("decreaseQtyBtn");
    const increaseBtn = document.getElementById("increaseQtyBtn");
    const addBtn = document.getElementById("detailAddToCartBtn");

    if (decreaseBtn && qtyDisplay) {
        decreaseBtn.addEventListener("click", function () {
            if (selectedQuantity > 1) {
                selectedQuantity--;
                qtyDisplay.textContent = selectedQuantity;
            }
        });
    }

    if (increaseBtn && qtyDisplay) {
        increaseBtn.addEventListener("click", function () {
            const maxAllowed = candle.stock > 0 ? candle.stock : 1;
            if (selectedQuantity < maxAllowed) {
                selectedQuantity++;
                qtyDisplay.textContent = selectedQuantity;
            }
        });
    }

    if (addBtn) {
        addBtn.addEventListener("click", function () {
            addToCart(candle.id, selectedQuantity);
        });
    }
}

function renderRelatedProducts(currentCandle) {
    const relatedGrid = document.getElementById("relatedGrid");
    if (!relatedGrid) return;

    const others = getAllProducts().filter(function (item) {
        return Number(item.id) !== Number(currentCandle.id);
    });

    others.sort(function (a, b) {
        const aSame = a.category === currentCandle.category ? 0 : 1;
        const bSame = b.category === currentCandle.category ? 0 : 1;
        return aSame - bSame;
    });

    const related = others.slice(0, 4);
    relatedGrid.innerHTML = "";

    related.forEach(function (candle) {
        const card = document.createElement("article");
        card.className = "related-card";
        const url = "productDetails.html?id=" + encodeURIComponent(candle.id);
        const name = escapeProductHtml(candle.name);
        const image = escapeProductHtml(candle.image);
        const priceLabel = typeof formatPrice === "function"
            ? formatPrice(candle.price)
            : Number(candle.price).toFixed(2) + " EGP";

        card.innerHTML =
            '<a href="' + url + '">' +
                '<img src="' + image + '" alt="' + name + ' candle" loading="lazy">' +
            "</a>" +
            '<div class="related-card-body">' +
                '<h3><a href="' + url + '">' + name + "</a></h3>" +
                "<p>" + priceLabel + "</p>" +
                '<a href="' + url + '" class="btn-primary">View Candle</a>' +
            "</div>";

        relatedGrid.appendChild(card);
    });
}

document.addEventListener("DOMContentLoaded", function () {
    showProductDetail();
});
