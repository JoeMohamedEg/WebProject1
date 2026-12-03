const PRODUCT_API_URL = 'http://localhost:3000/candles';
let productCatalog = [];

async function loadProducts() {
    let response;
    try {
        response = await fetch(PRODUCT_API_URL);
    } catch {
        throw new Error("Can't reach the server. Is the API running?");
    }

    if (!response.ok) {
        throw new Error("Couldn't load candles. Please try again.");
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
        throw new Error('The server returned an invalid candle list.');
    }

    productCatalog = products;
    return productCatalog;
}

function getAllProducts() {
    return productCatalog;
}

function getProductById(productId) {
    return productCatalog.find(function (item) {
        return String(item.id) === String(productId);
    }) || null;
}

function formatPrice(amount) {
    return Number(amount).toFixed(2) + ' EGP';
}

function escapeProductHtml(value) {
    const element = document.createElement('span');
    element.textContent = value == null ? '' : String(value);
    return element.innerHTML;
}
