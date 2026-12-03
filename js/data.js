const PRODUCT_API_URL = 'http://localhost:3000/candles';

const FALLBACK_CANDLES = [
    {
        id: 1,
        name: "Vanilla Dream",
        price: 260,
        category: "Sweet & Warm",
        scent: "Madagascar Vanilla",
        stock: 18,
        image: "images/vanilla-dream.jpg"
    },
    {
        id: 2,
        name: "Rose Bliss",
        price: 320,
        category: "Floral",
        scent: "Damask Rose",
        stock: 14,
        image: "images/rose-bliss.jpg"
    },
    {
        id: 3,
        name: "Lavender Calm",
        price: 280,
        category: "Herbal & Fresh",
        scent: "French Lavender",
        stock: 22,
        image: "images/lavender-calm.jpg"
    },
    {
        id: 4,
        name: "Cinnamon Warmth",
        price: 310,
        category: "Woody & Spicy",
        scent: "Ceylon Cinnamon",
        stock: 11,
        image: "images/cinnamon-warmth.jpg"
    },
    {
        id: 5,
        name: "Honey Oat",
        price: 290,
        category: "Sweet & Warm",
        scent: "Wildflower Honey",
        stock: 9,
        image: "images/honey-oat.jpg"
    },
    {
        id: 6,
        name: "Jasmine Night",
        price: 340,
        category: "Floral",
        scent: "Night-Blooming Jasmine",
        stock: 6,
        image: "images/jasmine-night.jpg"
    },
    {
        id: 7,
        name: "Amber Woods",
        price: 360,
        category: "Woody & Spicy",
        scent: "Golden Amber & Sandalwood",
        stock: 15,
        image: "images/amber-woods.jpg"
    },
    {
        id: 8,
        name: "Citrus Breeze",
        price: 240,
        category: "Herbal & Fresh",
        scent: "Blood Orange & Bergamot",
        stock: 20,
        image: "images/citrus-breeze.jpg"
    }
];

let productCatalog = FALLBACK_CANDLES.slice();

async function loadProducts() {
    try {
        const response = await fetch(PRODUCT_API_URL);
        if (response.ok) {
            const products = await response.json();
            if (Array.isArray(products) && products.length > 0) {
                productCatalog = products;
                return productCatalog;
            }
        }
    } catch (error) {
        productCatalog = FALLBACK_CANDLES.slice();
    }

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
