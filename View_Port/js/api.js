const API = {

    async request(endpoint, options = {}) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...options.headers
                }
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || `Request failed: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error("API Error:", error);
            throw error;
        }
    },

    getCategories() {
        return this.request("/categories");
    },

    addCategory(categoryName) {
        return this.request("/categories", {
            method: "POST",
            body: JSON.stringify({ categoryName })
        });
    },

    getProviders() {
        return this.request("/providers");
    },

    getProviderById(id) {
        return this.request(`/providers/${id}`);
    },

    searchProviders(service) {
        return this.request(`/providers/search?service=${encodeURIComponent(service)}`);
    },

    filterByCity(city) {
        return this.request(`/providers/city?city=${encodeURIComponent(city)}`);
    },

    filterByCategory(categoryId) {
        return this.request(`/providers/category/${categoryId}`);
    },

    filterByPrice(maxPrice) {
        return this.request(`/providers/price?maxPrice=${maxPrice}`);
    },

    filterByRating(minRating) {
        return this.request(`/providers/rating?minRating=${minRating}`);
    },

    addProvider(providerData) {
        return this.request("/providers", {
            method: "POST",
            body: JSON.stringify(providerData)
        });
    },

    registerUser(userData) {
        return this.request("/users/register", {
            method: "POST",
            body: JSON.stringify(userData)
        });
    },

    loginUser(loginData) {
        return this.request("/users/login", {
            method: "POST",
            body: JSON.stringify(loginData)
        });
    },

    createBooking(bookingData) {
        return this.request("/bookings", {
            method: "POST",
            body: JSON.stringify(bookingData)
        });
    },

    getAllBookings() {
        return this.request("/bookings");
    },

    getBookingsByProvider(providerId) {
        return this.request(`/bookings/provider/${providerId}`);
    }
};

window.API = API;


// GLOBAL VARIABLES

let allProviders = [];
let allCategories = [];
let currentUser = null;
let selectedProvider = null;


// LOAD CATEGORIES

async function loadCategories() {

    const container = document.getElementById("categories-container");
    const providerDropdown = document.getElementById("categoryId");
    const filterDropdown = document.getElementById("category-filter");

    try {
        const categories = await API.getCategories();
        allCategories = categories;

        if (container) {
            container.innerHTML = "";

            categories.forEach(category => {
                const card = document.createElement("div");
                card.className = "category-card";

                const heading = document.createElement("h3");
                heading.textContent = category.categoryName;

                card.appendChild(heading);
                container.appendChild(card);
            });
        }

        if (providerDropdown) {
            providerDropdown.innerHTML =
                '<option value="">Select Category</option>';

            categories.forEach(category => {
                const option = document.createElement("option");
                option.value = category.id;
                option.textContent = category.categoryName;
                providerDropdown.appendChild(option);
            });

            const newOption = document.createElement("option");
            newOption.value = "new";
            newOption.textContent = "+ Add New Category";
            providerDropdown.appendChild(newOption);
        }

        if (filterDropdown) {
            filterDropdown.innerHTML =
                '<option value="">All Categories</option>';

            categories.forEach(category => {
                const option = document.createElement("option");
                option.value = category.id;
                option.textContent = category.categoryName;
                filterDropdown.appendChild(option);
            });
        }

    } catch (error) {
        console.error("Categories loading failed:", error);

        if (container) {
            container.textContent = "Categories could not be loaded.";
        }
    }
}


// CUSTOM CATEGORY

function setupCustomCategory() {

    const dropdown = document.getElementById("categoryId");
    const customContainer = document.getElementById("custom-category-container");
    const customInput = document.getElementById("custom-category");

    if (!dropdown || !customContainer || !customInput) return;

    dropdown.addEventListener("change", function () {

        if (dropdown.value === "new") {
            customContainer.hidden = false;
            customInput.required = true;
        } else {
            customContainer.hidden = true;
            customInput.required = false;
            customInput.value = "";
        }
    });
}


// LOAD PROVIDERS

async function loadProviders() {

    const container = document.getElementById("providers-container");

    if (!container) return;

    try {
        container.textContent = "Loading service providers...";

        allProviders = await API.getProviders();

        displayProviders(allProviders);

    } catch (error) {
        console.error("Providers loading failed:", error);
        container.textContent = "Service providers could not be loaded.";
    }
}


// DISPLAY PROVIDERS

function displayProviders(providers) {

    const container = document.getElementById("providers-container");
    const message = document.getElementById("providers-message");

    if (!container) return;

    container.innerHTML = "";

    if (!providers || providers.length === 0) {
        container.textContent = "No service providers found.";

        if (message) message.textContent = "";

        return;
    }

    providers.forEach(provider => {

        const card = document.createElement("div");
        card.className = "provider-card";

        const heading = document.createElement("h3");
        heading.textContent = provider.businessName || "Service Provider";

        const service = document.createElement("p");
        service.textContent =
            "Service: " + (provider.serviceName || "Not available");

        const city = document.createElement("p");
        city.textContent =
            "City: " + (provider.city || "Not available");

        const price = document.createElement("p");
        price.textContent =
            "Price: ₹" + (provider.price ?? "Not available");

        const rating = document.createElement("p");
        rating.textContent =
            "Rating: " + (provider.rating ?? "Not rated") + " ★";

        const detailsButton = document.createElement("button");
        detailsButton.type = "button";
        detailsButton.textContent = "View Details";

        detailsButton.addEventListener("click", function () {
            showProviderDetails(provider);
        });

        const bookButton = document.createElement("button");
        bookButton.type = "button";
        bookButton.textContent = "Book Now";

        bookButton.addEventListener("click", function () {
            openBookingForm(provider);
        });

        card.appendChild(heading);
        card.appendChild(service);
        card.appendChild(city);
        card.appendChild(price);
        card.appendChild(rating);
        card.appendChild(detailsButton);
        card.appendChild(bookButton);

        container.appendChild(card);
    });

    if (message) {
        message.textContent =
            providers.length + " service providers found.";
    }
}


// SEARCH AND FILTERS

function applyFilters() {

    const searchInput = document.getElementById("service-search");
    const cityInput = document.getElementById("city-filter");
    const categoryInput = document.getElementById("category-filter");
    const priceInput = document.getElementById("price-filter");
    const ratingInput = document.getElementById("rating-filter");

    const search = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const city = cityInput ? cityInput.value.trim().toLowerCase() : "";
    const categoryId = categoryInput ? categoryInput.value : "";
    const maxPrice = priceInput ? priceInput.value : "";
    const minRating = ratingInput ? ratingInput.value : "";

    const filteredProviders = allProviders.filter(provider => {

        const matchesSearch =
            !search ||
            (provider.serviceName || "").toLowerCase().includes(search) ||
            (provider.businessName || "").toLowerCase().includes(search) ||
            (provider.description || "").toLowerCase().includes(search);

        const matchesCity =
            !city ||
            (provider.city || "").toLowerCase().includes(city);

        const matchesCategory =
            !categoryId ||
            String(provider.categoryId) === String(categoryId);

        const matchesPrice =
            !maxPrice ||
            (provider.price !== null &&
             provider.price !== undefined &&
             Number(provider.price) <= Number(maxPrice));

        const matchesRating =
            !minRating ||
            (provider.rating !== null &&
             provider.rating !== undefined &&
             Number(provider.rating) >= Number(minRating));

        return matchesSearch &&
               matchesCity &&
               matchesCategory &&
               matchesPrice &&
               matchesRating;
    });

    displayProviders(filteredProviders);
}


// RESET FILTERS

function resetFilters() {

    const ids = [
        "service-search",
        "city-filter",
        "category-filter",
        "price-filter",
        "rating-filter"
    ];

    ids.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = "";
    });

    displayProviders(allProviders);
}


// PROVIDER DETAILS

function showProviderDetails(provider) {

    const modal = document.getElementById("provider-modal");

    if (!modal) return;

    const category = allCategories.find(
        item => String(item.id) === String(provider.categoryId)
    );

    document.getElementById("detail-business-name").textContent =
        provider.businessName || "Not available";

    document.getElementById("detail-service-name").textContent =
        provider.serviceName || "Not available";

    document.getElementById("detail-category").textContent =
        category ? category.categoryName : "Not available";

    document.getElementById("detail-description").textContent =
        provider.description || "Not available";

    document.getElementById("detail-phone").textContent =
        provider.phone || "Not available";

    document.getElementById("detail-address").textContent =
        provider.address || "Not available";

    document.getElementById("detail-city").textContent =
        provider.city || "Not available";

    document.getElementById("detail-price").textContent =
        provider.price ?? "Not available";

    document.getElementById("detail-rating").textContent =
        provider.rating ?? "Not rated";

    modal.hidden = false;
}


function closeProviderDetails() {

    const modal = document.getElementById("provider-modal");

    if (modal) modal.hidden = true;
}
// ================= BOOKING SYSTEM =================



function createBookingModal() {
    if (document.getElementById("booking-modal")) return;

    const modal = document.createElement("div");
    modal.id = "booking-modal";
    modal.hidden = true;

    modal.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.6);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        padding: 15px;
    `;

    modal.innerHTML = `
        <div style="
            background: white;
            padding: 25px;
            border-radius: 12px;
            width: 100%;
            max-width: 450px;
            max-height: 90vh;
            overflow-y: auto;
            color: #222;
        ">
            <h2>Book a Service</h2>
            <p>Provider: <strong id="booking-provider-name"></strong></p>

            <form id="booking-form">
                <label>Your Name</label>
                <input id="booking-name" type="text" required
                    style="width:100%;padding:10px;margin:6px 0 12px;">

                <label>Phone Number</label>
                <input id="booking-phone" type="tel" required
                    style="width:100%;padding:10px;margin:6px 0 12px;">

                <label>Booking Date</label>
                <input id="booking-date" type="date" required
                    style="width:100%;padding:10px;margin:6px 0 12px;">

                <label>Booking Time</label>
                <input id="booking-time" type="time" required
                    style="width:100%;padding:10px;margin:6px 0 12px;">

                <label>Your Address</label>
                <textarea id="booking-address" required
                    style="width:100%;padding:10px;margin:6px 0 12px;"></textarea>

                <p id="booking-message"></p>

                <button type="submit"
                    style="background:#2563eb;color:white;padding:10px 18px;border:0;border-radius:6px;cursor:pointer;">
                    Confirm Booking
                </button>

                <button type="button" id="close-booking-button"
                    style="padding:10px 18px;margin-left:8px;cursor:pointer;">
                    Cancel
                </button>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("booking-form")
        .addEventListener("submit", submitBooking);

    document.getElementById("close-booking-button")
        .addEventListener("click", closeBookingForm);
}

function openBookingForm(provider) {
    selectedProvider = provider;

    createBookingModal();

    const modal = document.getElementById("booking-modal");
    const form = document.getElementById("booking-form");

    form.reset();

    document.getElementById("booking-provider-name").textContent =
        provider.businessName || provider.serviceName || "Service Provider";

    document.getElementById("booking-message").textContent = "";

    const today = new Date().toISOString().split("T")[0];
    document.getElementById("booking-date").min = today;

    modal.hidden = false;
    modal.style.display = "flex";
}

function closeBookingForm() {
    const modal = document.getElementById("booking-modal");

    if (modal) {
        modal.hidden = true;
        modal.style.display = "none";
    }

    selectedProvider = null;
}

async function submitBooking(event) {
    event.preventDefault();

    if (!selectedProvider) {
        alert("Please select a service provider.");
        return;
    }

    const customerName =
        document.getElementById("booking-name").value.trim();

    const customerPhone =
        document.getElementById("booking-phone").value.trim();

    const bookingDate =
        document.getElementById("booking-date").value;

    const bookingTime =
        document.getElementById("booking-time").value;

    const customerAddress =
        document.getElementById("booking-address").value.trim();

    const message = document.getElementById("booking-message");

    if (!customerName || !customerPhone || !bookingDate ||
        !bookingTime || !customerAddress) {
        message.textContent = "Please fill all fields.";
        return;
    }

    if (!/^[0-9]{10,15}$/.test(customerPhone)) {
        message.textContent = "Please enter a valid phone number.";
        return;
    }

    const today = new Date().toISOString().split("T")[0];

    if (bookingDate < today) {
        message.textContent = "Please select today or a future date.";
        return;
    }

    const bookingData = {
        providerId: Number(selectedProvider.id),
        customerName: customerName,
        customerPhone: customerPhone,
        bookingDate: bookingDate,
        bookingTime: bookingTime,
        customerAddress: customerAddress
    };

    const submitButton = document.querySelector(
        "#booking-form button[type='submit']"
    );

    submitButton.disabled = true;
    submitButton.textContent = "Booking...";

    try {
        await API.createBooking(bookingData);

        message.style.color = "green";
        message.textContent =
            "Booking submitted successfully! Your booking is pending confirmation.";

        document.getElementById("booking-form").reset();

    } catch (error) {
        message.style.color = "red";
        message.textContent =
            error.message || "Booking failed. Please try again.";
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Confirm Booking";
    }
}


// ================= PROVIDER REGISTRATION =================

function setupProviderForm() {
    const form = document.getElementById("provider-form");

    if (!form) return;

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const providerData = {
            businessName: document.getElementById("business-name")?.value.trim(),
            serviceName: document.getElementById("service-name")?.value.trim(),
            categoryId: Number(document.getElementById("provider-category")?.value),
            description: document.getElementById("provider-description")?.value.trim(),
            phone: document.getElementById("provider-phone")?.value.trim(),
            address: document.getElementById("provider-address")?.value.trim(),
            city: document.getElementById("provider-city")?.value.trim(),
            price: Number(document.getElementById("provider-price")?.value)
        };

        try {
            await API.addProvider(providerData);

            alert("Provider registered successfully!");
            form.reset();

            await loadProviders();

        } catch (error) {
            alert(error.message || "Provider registration failed.");
        }
    });
}


// ================= USER REGISTRATION =================

function setupUserRegistration() {
    const form = document.getElementById("user-register-form");

    if (!form) return;

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const userData = {
            name: document.getElementById("register-name")?.value.trim(),
            email: document.getElementById("register-email")?.value.trim(),
            password: document.getElementById("register-password")?.value
        };

        try {
            await API.registerUser(userData);

            alert("Registration successful! Please login.");
            form.reset();

        } catch (error) {
            alert(error.message || "Registration failed.");
        }
    });
}


// ================= USER LOGIN =================

function setupUserLogin() {
    const form = document.getElementById("user-login-form");

    if (!form) return;

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("login-email")?.value.trim();
        const password = document.getElementById("login-password")?.value;

        try {
            const result = await API.loginUser({ email, password });

            currentUser = result;

            localStorage.setItem("currentUser", JSON.stringify(result));

            const loginForm = document.getElementById("user-login-form");
            const session = document.getElementById("user-session");
            const userName = document.getElementById("logged-in-user");

            if (loginForm) loginForm.style.display = "none";
            if (session) session.style.display = "block";

            if (userName) {
                userName.textContent =
                    result.name || result.user?.name || email;
            }

            alert("Login successful!");

        } catch (error) {
            alert(error.message || "Login failed.");
        }
    });
}


// ================= USER LOGOUT =================

function setupLogout() {
    const logoutButton = document.getElementById("logout-button");

    if (!logoutButton) return;

    logoutButton.addEventListener("click", function() {
        currentUser = null;
        localStorage.removeItem("currentUser");

        const loginForm = document.getElementById("user-login-form");
        const session = document.getElementById("user-session");
        const loggedInUser = document.getElementById("logged-in-user");

        if (loginForm) loginForm.style.display = "block";
        if (session) session.style.display = "none";
        if (loggedInUser) loggedInUser.textContent = "";

        alert("You have been logged out.");
    });
}


// ================= PAGE INITIALIZATION =================

document.addEventListener("DOMContentLoaded", async function() {
    await loadCategories();
    await loadProviders();

    setupCustomCategory();
    setupProviderForm();
    setupUserRegistration();
    setupUserLogin();
    setupLogout();

    const searchButton = document.getElementById("search-button");
    const searchInput = document.getElementById("search-input");

    if (searchButton) {
        searchButton.addEventListener("click", applyFilters);
    }

    if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
    }

    const resetButton = document.getElementById("reset-filters");

    if (resetButton) {
        resetButton.addEventListener("click", resetFilters);
    }

    const closeProviderButton =
        document.getElementById("close-provider-modal");

    if (closeProviderButton) {
        closeProviderButton.addEventListener("click", closeProviderDetails);
    }

    const providerModal = document.getElementById("provider-modal");

    if (providerModal) {
        providerModal.addEventListener("click", function(event) {
            if (event.target === providerModal) {
                closeProviderDetails();
            }
        });
    }
});
