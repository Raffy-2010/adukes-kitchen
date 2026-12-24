/* =========================================
   ADUKE'S KITCHEN — MAIN JAVASCRIPT
========================================= */

// BUSINESS SETTINGS
const BUSINESS = {
    whatsapp: "2347049395955",
    currency: "₦"
};


// =========================================
// ELEMENTS
// =========================================

const cartButton = document.getElementById("cartButton");
const cartPanel = document.getElementById("cartPanel");
const cartOverlay = document.getElementById("cartOverlay");
const closeCartButton = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const cartEmpty = document.getElementById("cartEmpty");
const checkoutButton = document.getElementById("checkoutButton");

const checkoutOverlay = document.getElementById("checkoutOverlay");
const checkoutForm = document.getElementById("checkoutForm");
const closeCheckout = document.getElementById("closeCheckout");
const cancelCheckout = document.getElementById("cancelCheckout");

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");


// =========================================
// PRICE FORMAT
// =========================================

function formatPrice(price) {
    return BUSINESS.currency + price.toLocaleString("en-NG");
}


// =========================================
// SHOPPING CART
// =========================================

let cart = [];


// OPEN CART
function openCart() {
    cartPanel?.classList.add("open");
    cartOverlay?.classList.add("open");
    document.body.style.overflow = "hidden";
}


// CLOSE CART
function hideCart() {
    cartPanel?.classList.remove("open");
    cartOverlay?.classList.remove("open");
    document.body.style.overflow = "";
}


cartButton?.addEventListener("click", openCart);
closeCartButton?.addEventListener("click", hideCart);
cartOverlay?.addEventListener("click", hideCart);


// =========================================
// ESCAPE HTML
// =========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// =========================================
// QUANTITY STEPPER BUTTONS
// =========================================

document.querySelectorAll(".quantity-stepper").forEach(stepper => {

    const input = stepper.querySelector(".food-quantity");
    const decreaseButton = stepper.querySelector(".quantity-decrease");
    const increaseButton = stepper.querySelector(".quantity-increase");

    if (!input) return;

    function updateQuantity(value) {

        let quantity = Number(value);

        if (!Number.isFinite(quantity)) {
            quantity = 1;
        }

        quantity = Math.floor(quantity);
        quantity = Math.max(1, Math.min(99, quantity));

        input.value = quantity;

        if (decreaseButton) {
            decreaseButton.disabled = quantity <= 1;
        }

        if (increaseButton) {
            increaseButton.disabled = quantity >= 99;
        }

    }

    decreaseButton?.addEventListener("click", () => {
        updateQuantity(Number(input.value) - 1);
    });

    increaseButton?.addEventListener("click", () => {
        updateQuantity(Number(input.value) + 1);
    });

    input.addEventListener("change", () => {
        updateQuantity(input.value);
    });

    input.addEventListener("blur", () => {
        updateQuantity(input.value);
    });

    updateQuantity(input.value);

});


// =========================================
// UPDATE CART
// =========================================

function updateCart() {

    if (!cartItems) return;

    cartItems.innerHTML = "";

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const confirmedTotal = cart.reduce(
        (total, item) =>
            total + (item.price === null ? 0 : item.price * item.quantity),
        0
    );

    const hasUnknownPrice = cart.some(item => item.price === null);

    if (cartCount) {
        cartCount.textContent = totalItems;
    }

    if (cartTotal) {
        cartTotal.textContent = formatPrice(confirmedTotal);
    }

    // PRICE CONFIRMATION MESSAGE
    let priceNote = document.getElementById("cartPriceNote");

    if (!priceNote) {

        priceNote = document.createElement("p");
        priceNote.id = "cartPriceNote";
        priceNote.className = "cart-price-note";

        const footer = document.querySelector(".cart-footer");

        if (footer) {
            footer.insertBefore(priceNote, footer.firstChild);
        }

    }

    if (priceNote) {
        priceNote.textContent = hasUnknownPrice
            ? "Some meal prices will be confirmed on WhatsApp."
            : "";
    }

    // EMPTY CART MESSAGE
    if (cart.length === 0) {

        if (cartEmpty) {
            cartItems.appendChild(cartEmpty);
            cartEmpty.style.display = "block";
        }

        return;
    }

    // CART ITEMS
    cart.forEach((item, index) => {

        const itemElement = document.createElement("div");
        itemElement.className = "cart-item";

        const priceText = item.price === null
            ? "Price to be confirmed"
            : formatPrice(item.price * item.quantity);

        itemElement.innerHTML = `
            <div class="cart-item-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p>${priceText}</p>

                <div class="quantity-controls">

                    <button
                        type="button"
                        data-action="decrease"
                        data-index="${index}"
                        ${item.quantity <= 1 ? "disabled" : ""}
                    >−</button>

                    <span>${item.quantity}</span>

                    <button
                        type="button"
                        data-action="increase"
                        data-index="${index}"
                        ${item.quantity >= 99 ? "disabled" : ""}
                    >+</button>

                </div>

            </div>

            <button
                type="button"
                class="remove-item"
                data-action="remove"
                data-index="${index}"
            >
                Remove
            </button>
        `;

        cartItems.appendChild(itemElement);

    });

}


// =========================================
// ADD FOOD TO CART
// =========================================

document.querySelectorAll(".add-to-cart").forEach(button => {

    button.addEventListener("click", () => {

        const card = button.closest(".food-card");

        if (!card) return;

        // GET SELECTED QUANTITY
        const quantityInput = card.querySelector(".food-quantity");

        const quantity = Number(quantityInput?.value || 1);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {

            alert("Please select a quantity between 1 and 99.");

            quantityInput?.focus();

            return;

        }

        // GET FOOD DETAILS
        let name = button.dataset.name;
        let price = Number(button.dataset.price);

        // HANDLE RICE SIZE
        const riceSelectorId = button.dataset.riceSelector;

        if (riceSelectorId) {

            const riceSelector = document.getElementById(riceSelectorId);

            if (riceSelector?.value === "big") {

                name = "Rice + Chicken (Big)";
                price = 3300;

            } else {

                name = "Rice + Chicken (Small)";
                price = 2800;

            }

        }

        if (!name) return;

        price = price > 0 ? price : null;

        // CHECK IF FOOD ALREADY EXISTS
        const existingItem = cart.find(item =>
            item.name === name && item.price === price
        );

        if (existingItem) {

            existingItem.quantity = Math.min(
                99,
                existingItem.quantity + quantity
            );

        } else {

            cart.push({
                name,
                price,
                quantity
            });

        }

        // UPDATE CART WITHOUT OPENING IT
        updateCart();

        // ADD BUTTON FEEDBACK
        const originalText = button.textContent;

        button.textContent = "Added ✓";
        button.classList.add("added");

        setTimeout(() => {

            button.textContent = originalText;
            button.classList.remove("added");

        }, 1000);

    });

});


// =========================================
// CART QUANTITY AND REMOVE CONTROLS
// =========================================

cartItems?.addEventListener("click", event => {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.action;

    if (!cart[index]) return;

    if (action === "increase") {

        cart[index].quantity = Math.min(
            99,
            cart[index].quantity + 1
        );

    }

    if (action === "decrease") {

        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }

    }

    if (action === "remove") {
        cart.splice(index, 1);
    }

    updateCart();

});


// =========================================
// FOOD CATEGORY FILTERS
// =========================================

const categoryButtons = document.querySelectorAll(".category-button");
const foodCards = document.querySelectorAll(".food-card");

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        categoryButtons.forEach(category => {
            category.classList.remove("active");
        });

        button.classList.add("active");

        const selectedCategory = button.dataset.category;

        foodCards.forEach(card => {

            const matches =
                selectedCategory === "all" ||
                card.dataset.category === selectedCategory;

            card.style.display = matches ? "" : "none";

        });

    });

});


// =========================================
// MOBILE NAVIGATION
// =========================================

function closeMobileMenu() {

    navLinks?.classList.remove("open");

    menuToggle?.classList.remove("active");

    menuToggle?.setAttribute("aria-expanded", "false");

    if (menuToggle) {
        menuToggle.textContent = "☰";
    }

}


menuToggle?.addEventListener("click", () => {

    const isOpen = navLinks?.classList.toggle("open");

    menuToggle.textContent = isOpen ? "✕" : "☰";

    menuToggle.classList.toggle("active", Boolean(isOpen));

    menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));

});


document.querySelectorAll(".nav-links a").forEach(link => {

    link.addEventListener("click", closeMobileMenu);

});


// =========================================
// HEADER SCROLL EFFECT
// =========================================

const header = document.getElementById("header");

window.addEventListener("scroll", () => {

    header?.classList.toggle("scrolled", window.scrollY > 50);

});


// =========================================
// SCROLL REVEAL ANIMATIONS
// =========================================

const revealElements = document.querySelectorAll(
    ".section-heading, .food-card, .feature, " +
    ".offers-content, .about-image, .about-content, " +
    ".review-card, .contact-section, " +
    ".order-step, .how-to-order-section"
);

if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                revealObserver.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.12
    });

    revealElements.forEach(element => {

        element.classList.add("reveal");
        revealObserver.observe(element);

    });

} else {

    revealElements.forEach(element => {

        element.classList.add("reveal");
        element.classList.add("visible");

    });

}


// =========================================
// LOADING SCREEN
// =========================================

function hideLoader() {

    const loader = document.getElementById("loader");

    if (loader) {
        loader.classList.add("hide");
    }

}

window.addEventListener("load", () => {

    setTimeout(hideLoader, 900);

});

setTimeout(hideLoader, 4000);


// =========================================
// WHATSAPP CHECKOUT FORM
// =========================================

let checkoutCloseTimer = null;


// OPEN CHECKOUT FORM
function showCheckout() {

    if (!checkoutOverlay) return;

    clearTimeout(checkoutCloseTimer);

    checkoutOverlay.classList.remove("closing");

    checkoutOverlay.style.display = "flex";

}


checkoutButton?.addEventListener("click", () => {

    if (cart.length === 0) {

        alert("Your basket is empty. Please add some meals first.");

        return;

    }

    showCheckout();

});


// CLOSE CHECKOUT FORM WITH ANIMATION
function hideCheckout() {

    if (!checkoutOverlay) return;

    if (checkoutOverlay.style.display === "none") return;

    checkoutOverlay.classList.add("closing");

    clearTimeout(checkoutCloseTimer);

    checkoutCloseTimer = setTimeout(() => {

        checkoutOverlay.style.display = "none";
        checkoutOverlay.classList.remove("closing");

    }, 250);

}


closeCheckout?.addEventListener("click", hideCheckout);

cancelCheckout?.addEventListener("click", hideCheckout);


// CLOSE WHEN CLICKING OUTSIDE THE FORM
checkoutOverlay?.addEventListener("click", event => {

    if (event.target === checkoutOverlay) {
        hideCheckout();
    }

});


// SUBMIT ORDER TO WHATSAPP
checkoutForm?.addEventListener("submit", event => {

    event.preventDefault();

    if (cart.length === 0) {

        alert("Your basket is empty.");

        hideCheckout();

        return;

    }

    const customerName =
        document.getElementById("customerName").value.trim();

    const customerPhone =
        document.getElementById("customerPhone").value.trim();

    const orderType =
        document.getElementById("orderType").value;

    const customerAddress =
        document.getElementById("customerAddress").value.trim();

    const orderNote =
        document.getElementById("orderNote").value.trim();


    if (!BUSINESS.whatsapp) {

        alert("Aduke's Kitchen WhatsApp number has not been added.");

        return;

    }


    let message = "Hello Aduke's Kitchen!\n\n";

    message += "I would like to place an order.\n\n";

    message += `Customer: ${customerName}\n`;
    message += `Phone: ${customerPhone}\n`;
    message += `Order Type: ${orderType}\n`;
    message += `Location: ${customerAddress}\n\n`;

    message += "MY ORDER:\n";


    let total = 0;
    let hasUnknownPrice = false;


    cart.forEach(item => {

        message += `${item.quantity} x ${item.name}`;

        if (item.price === null || item.price === 0) {

            message += " - Price to be confirmed";

            hasUnknownPrice = true;

        } else {

            const itemTotal = item.price * item.quantity;

            total += itemTotal;

            message += ` - ${formatPrice(itemTotal)}`;

        }

        message += "\n";

    });


    message += `\nConfirmed subtotal: ${formatPrice(total)}`;

    if (hasUnknownPrice) {

        message += "\nSome meal prices are still to be confirmed.";

    }

    if (orderNote) {

        message += `\n\nAdditional Instructions: ${orderNote}`;

    }

    message += "\n\nPlease confirm my order. Thank you!";


    const whatsappLink =
        `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;


    window.location.href = whatsappLink;

});


// =========================================
// ESCAPE KEY CONTROLS
// =========================================

document.addEventListener("keydown", event => {

    if (event.key !== "Escape") return;

    if (
        checkoutOverlay &&
        checkoutOverlay.style.display === "flex"
    ) {

        hideCheckout();

        return;

    }

    if (cartPanel?.classList.contains("open")) {

        hideCart();

        return;

    }

    closeMobileMenu();

});


// =========================================
// FLOATING WHATSAPP BUTTON
// =========================================

const whatsappFloat = document.querySelector(".whatsapp-float");

if (whatsappFloat && BUSINESS.whatsapp) {

    whatsappFloat.href = `https://wa.me/${BUSINESS.whatsapp}`;

    whatsappFloat.target = "_blank";

    whatsappFloat.rel = "noopener noreferrer";

}


// =========================================
// RICE PLATE SIZE SELECTION
// =========================================

document.querySelectorAll(".rice-size-option").forEach(button => {

    button.addEventListener("click", () => {

        const card = button.closest(".food-card");

        if (!card) return;

        const select = card.querySelector("#rice-size");

        if (!select) return;

        const size = button.dataset.size;

        select.value = size;

        select.dispatchEvent(new Event("change", {
            bubbles: true
        }));

        card.querySelectorAll(".rice-size-option").forEach(option => {

            option.classList.remove("active");

        });

        button.classList.add("active");

    });

});


// =========================================
// INITIALISE CART
// =========================================

updateCart();

console.log("Aduke's Kitchen is ready!");