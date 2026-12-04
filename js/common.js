const THEME_STORAGE_KEY = "theme";

function getSavedTheme() {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
}

const SUN_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="4.5"></circle>' +
        '<line x1="12" y1="2" x2="12" y2="4.5"></line>' +
        '<line x1="12" y1="19.5" x2="12" y2="22"></line>' +
        '<line x1="4.93" y1="4.93" x2="6.7" y2="6.7"></line>' +
        '<line x1="17.3" y1="17.3" x2="19.07" y2="19.07"></line>' +
        '<line x1="2" y1="12" x2="4.5" y2="12"></line>' +
        '<line x1="19.5" y1="12" x2="22" y2="12"></line>' +
        '<line x1="4.93" y1="19.07" x2="6.7" y2="17.3"></line>' +
        '<line x1="17.3" y1="6.7" x2="19.07" y2="4.93"></line>' +
    "</svg>";

const MOON_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>' +
    "</svg>";

function applyTheme(theme) {
    const activeTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", activeTheme);
    localStorage.setItem(THEME_STORAGE_KEY, activeTheme);

    const toggleBtn = document.getElementById("themeToggleBtn");
    if (!toggleBtn) return;

    const isDark = activeTheme === "dark";
    toggleBtn.innerHTML = isDark ? SUN_ICON_SVG : MOON_ICON_SVG;
    toggleBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    toggleBtn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
}

function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
}

applyTheme(getSavedTheme());

function updateCartCount() {
    const badge = document.getElementById("cartCountBadge");
    if (!badge) return;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    let totalItems = 0;
    for (let i = 0; i < cart.length; i++) {
        totalItems += cart[i].quantity || 1;
    }
    badge.textContent = totalItems;
}

function setupAccountAction() {
    const accountLink = document.querySelector('a[aria-label="Account"]');
    const savedSession = localStorage.getItem("session") || sessionStorage.getItem("session");
    if (!accountLink || !savedSession) return;

    let session;
    try {
        session = JSON.parse(savedSession);
    } catch {
        return;
    }

    if (session.role === "admin") {
        const dashboardLink = document.createElement("a");
        dashboardLink.className = "admin-dashboard-link";
        dashboardLink.href = "dashboard.html";
        dashboardLink.textContent = "Dashboard";
        accountLink.insertAdjacentElement("beforebegin", dashboardLink);
    }

    accountLink.href = "product.html";
    accountLink.setAttribute("aria-label", "Log out");
    accountLink.setAttribute("title", "Log out");
    accountLink.innerHTML = '<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>';
    accountLink.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        localStorage.removeItem("session");
        sessionStorage.removeItem("session");
        window.location.replace("product.html");
    });
}

function addToCart(productId, quantity) {
    const qty = quantity && quantity > 0 ? quantity : 1;
    const product = typeof getProductById === "function" ? getProductById(productId) : null;
    if (!product) return;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItem = cart.find(function (item) {
        return item.id === product.id;
    });

    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: qty
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    showToast(product.name + " added to cart");
}

function showToast(message) {
    const toast = document.getElementById("toastMessage");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toast.hideTimer);
    toast.hideTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2400);
}

function setPageLoader(isVisible) {
    const loader = document.getElementById("pageLoader");
    if (!loader) return;
    loader.classList.toggle("active", isVisible);
}

function navigateWithTransition(targetUrl) {
    setPageLoader(true);
    setTimeout(function () {
        window.location.href = targetUrl;
    }, 500);
}

document.addEventListener("DOMContentLoaded", function () {
    applyTheme(getSavedTheme());
    updateCartCount();
    setupAccountAction();

    const themeToggleBtn = document.getElementById("themeToggleBtn");
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", toggleTheme);
    }

    const yearSpan = document.getElementById("currentYear");
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    const menuBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.getElementById("navLinks");
    if (menuBtn && navLinks) {
        menuBtn.addEventListener("click", function () {
            navLinks.classList.toggle("open");
        });
    }

    const headerSearchForm = document.getElementById("headerSearchForm");
    const headerSearchInput = document.getElementById("headerSearchInput");
    if (headerSearchForm && headerSearchInput) {
        headerSearchForm.addEventListener("submit", function (event) {
            event.preventDefault();
            const query = headerSearchInput.value.trim();
            const targetUrl = query
                ? "product.html?search=" + encodeURIComponent(query)
                : "product.html";
            navigateWithTransition(targetUrl);
        });
    }

    document.addEventListener("click", function (event) {
        const link = event.target.closest("a");
        if (!link) return;

        const href = link.getAttribute("href");
        if (
            !href ||
            href.startsWith("#") ||
            href.startsWith("http") ||
            href.startsWith("mailto:") ||
            href.startsWith("tel:") ||
            link.target === "_blank" ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey
        ) {
            return;
        }

        event.preventDefault();
        navigateWithTransition(href);
    });

    const header = document.getElementById("siteHeader");
    const backToTopBtn = document.getElementById("backToTopBtn");

    window.addEventListener("scroll", function () {
        if (header) {
            header.classList.toggle("scrolled", window.scrollY > 20);
        }
        if (backToTopBtn) {
            backToTopBtn.classList.toggle("visible", window.scrollY > 300);
        }
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    observeRevealItems();

    setTimeout(function () {
        setPageLoader(false);
    }, 450);
});

window.addEventListener("pageshow", function () {
    setTimeout(function () {
        setPageLoader(false);
    }, 200);
});

function observeRevealItems() {
    const items = document.querySelectorAll(".reveal-item:not(.revealed)");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
        items.forEach(function (el) {
            el.classList.add("revealed");
        });
        return;
    }

    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("revealed");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    items.forEach(function (el) {
        observer.observe(el);
    });
}
