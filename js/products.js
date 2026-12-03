let activeCategory = "All";
let catalogDelayTimer = null;

function displayProducts(productsList) {
    const grid = document.getElementById("productsGrid");
    const emptyState = document.getElementById("emptyState");
    const loadingBox = document.getElementById("catalogLoading");
    const countLabel = document.getElementById("resultsCount");
    if (!grid) return;

    if (loadingBox) loadingBox.hidden = true;
    grid.hidden = false;
    grid.innerHTML = "";
    grid.classList.remove("fade-in");

    if (countLabel) {
        countLabel.textContent = "Showing " + productsList.length + " of " + getAllProducts().length + " candles";
    }

    if (productsList.length === 0) {
        if (emptyState) emptyState.hidden = false;
        return;
    }

    if (emptyState) emptyState.hidden = true;

    productsList.forEach(function (candle) {
        const card = document.createElement("article");
        card.className = "product-card";

        const detailsUrl = "productDetails.html?id=" + encodeURIComponent(candle.id);
        const name = escapeProductHtml(candle.name);
        const category = escapeProductHtml(candle.category);
        const scentNotes = escapeProductHtml(candle.scentNotes);
        const image = escapeProductHtml(candle.image);
        const id = escapeProductHtml(candle.id);
        const priceLabel = typeof formatPrice === "function"
            ? formatPrice(candle.price)
            : Number(candle.price).toFixed(2) + " EGP";

        card.innerHTML =
            '<a href="' + detailsUrl + '" class="product-image-link" aria-label="View ' + name + '">' +
                '<img src="' + image + '" alt="' + name + ' scented candle" loading="lazy">' +
                '<span class="product-category-tag">' + category + "</span>" +
            "</a>" +
            '<div class="product-info">' +
                '<h3 class="product-title"><a href="' + detailsUrl + '">' + name + "</a></h3>" +
                '<p class="product-notes">' + scentNotes + "</p>" +
                '<p class="product-price">' + priceLabel + "</p>" +
                '<div class="product-card-actions">' +
                    '<button type="button" class="btn-primary add-cart-btn" data-id="' + id + '">' +
                        '<i class="fa-solid fa-cart-shopping"></i> Add to Cart' +
                    "</button>" +
                    '<a href="' + detailsUrl + '" class="btn-details">Details</a>' +
                "</div>" +
            "</div>";

        const addButton = card.querySelector(".add-cart-btn");
        addButton.addEventListener("click", function () {
            addToCart(candle.id, 1);
        });

        grid.appendChild(card);
    });

    void grid.offsetWidth;
    grid.classList.add("fade-in");
}

function scheduleCatalogUpdate(delayMs) {
    const grid = document.getElementById("productsGrid");
    const emptyState = document.getElementById("emptyState");
    const loadingBox = document.getElementById("catalogLoading");

    clearTimeout(catalogDelayTimer);

    if (grid) grid.hidden = true;
    if (emptyState) emptyState.hidden = true;
    if (loadingBox) loadingBox.hidden = false;

    catalogDelayTimer = setTimeout(function () {
        applyCatalogFilters();
    }, delayMs);
}

function applyCatalogFilters() {
    const searchInput = document.getElementById("productSearchInput");
    const sortSelect = document.getElementById("sortSelect");

    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const sortValue = sortSelect ? sortSelect.value : "default";

    let filtered = getAllProducts().filter(function (candle) {
        const matchesCategory = activeCategory === "All" || candle.category === activeCategory;
        const matchesSearch =
            !query ||
            candle.name.toLowerCase().includes(query) ||
            candle.scentNotes.toLowerCase().includes(query) ||
            candle.category.toLowerCase().includes(query);

        return matchesCategory && matchesSearch;
    });

    if (sortValue === "price-asc") {
        filtered.sort(function (a, b) {
            return a.price - b.price;
        });
    } else if (sortValue === "price-desc") {
        filtered.sort(function (a, b) {
            return b.price - a.price;
        });
    } else if (sortValue === "name-asc") {
        filtered.sort(function (a, b) {
            return a.name.localeCompare(b.name);
        });
    } else if (sortValue === "rating-desc") {
        filtered.sort(function (a, b) {
            return b.rating - a.rating;
        });
    } else {
        filtered.sort(function (a, b) {
            return Number(b.featured) - Number(a.featured);
        });
    }

    displayProducts(filtered);
}

function searchProduct() {
    scheduleCatalogUpdate(700);
}

function filterProduct(category) {
    activeCategory = category || "All";

    const buttons = document.querySelectorAll(".filter-btn");
    buttons.forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.category === activeCategory);
    });

    scheduleCatalogUpdate(500);
}

function sortProduct() {
    scheduleCatalogUpdate(500);
}

function resetCatalogFilters() {
    const searchInput = document.getElementById("productSearchInput");
    const sortSelect = document.getElementById("sortSelect");

    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "default";

    filterProduct("All");
}

document.addEventListener("DOMContentLoaded", async function () {
    const params = new URLSearchParams(window.location.search);
    const initialSearch = params.get("search");
    const searchInput = document.getElementById("productSearchInput");
    const headerSearchInput = document.getElementById("headerSearchInput");

    if (initialSearch && searchInput) {
        searchInput.value = initialSearch;
        if (headerSearchInput) {
            headerSearchInput.value = initialSearch;
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", searchProduct);
    }

    const sortSelect = document.getElementById("sortSelect");
    if (sortSelect) {
        sortSelect.addEventListener("change", sortProduct);
    }

    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            filterProduct(btn.dataset.category);
        });
    });

    const resetBtn = document.getElementById("resetFiltersBtn");
    if (resetBtn) {
        resetBtn.addEventListener("click", resetCatalogFilters);
    }

    const loadingBox = document.getElementById("catalogLoading");
    const grid = document.getElementById("productsGrid");
    if (grid) grid.hidden = true;
    if (loadingBox) {
        loadingBox.hidden = false;
        loadingBox.innerHTML = '<div class="loader-spinner"></div><p>Loading candles...</p>';
    }

    try {
        await loadProducts();
        applyCatalogFilters();
    } catch (error) {
        if (loadingBox) {
            loadingBox.innerHTML = '<p class="catalog-error" role="alert">' + escapeProductHtml(error.message) + '</p>';
        } else {
            showToast(error.message);
        }
    }
});
