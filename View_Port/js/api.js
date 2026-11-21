const API = {

    // Common API request function with JWT authentication
    async request(endpoint, options = {}) {
        try {
            const headers = {
                "Content-Type": "application/json",
                ...options.headers
            };

            if (currentUser && currentUser.token) {
                headers["Authorization"] = "Bearer " + currentUser.token;
            }

            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers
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
            body: JSON.stringify({
                categoryName: categoryName
            })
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

    getCurrentUser() {
        return this.request("/users/me");
    }
};

window.API = API;


// ================= GLOBAL DATA =================

let allProviders = [];
let allCategories = [];
let currentUser = null;
// ================= DEMO PROVIDERS =================

const demoProviders = [
    {
        businessName: "Demo Electrician",
        serviceName: "Electrical Services",
        city: "Demo City",
        price: 500,
        rating: 4.5,
        description: "Sample profile for demonstration only.",
        isDemo: true
    },
    {
        businessName: "Demo Plumber",
        serviceName: "Plumbing Services",
        city: "Demo City",
        price: 400,
        rating: 4.2,
        description: "Sample profile for demonstration only.",
        isDemo: true
    },
    {
        businessName: "Demo Carpenter",
        serviceName: "Carpentry Services",
        city: "Demo City",
        price: 700,
        rating: 4.3,
        description: "Sample profile for demonstration only.",
        isDemo: true
    },
    {
        businessName: "Demo AC Repair",
        serviceName: "AC Repair Services",
        city: "Demo City",
        price: 600,
        rating: 4.6,
        description: "Sample profile for demonstration only.",
        isDemo: true
    }
];


// ================= LOAD CATEGORIES =================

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


// ================= CUSTOM CATEGORY INPUT =================

function setupCustomCategory() {

    const categoryDropdown = document.getElementById("categoryId");
    const customContainer = document.getElementById("custom-category-container");
    const customInput = document.getElementById("custom-category");

    if (!categoryDropdown || !customContainer || !customInput) return;

    categoryDropdown.addEventListener("change", function () {

        if (categoryDropdown.value === "new") {
            customContainer.hidden = false;
            customInput.required = true;
        } else {
            customContainer.hidden = true;
            customInput.required = false;
            customInput.value = "";
        }

    });
}


// ================= LOAD PROVIDERS =================

async function loadProviders() {

    const container = document.getElementById("providers-container");

    if (!container) return;

    try {
        container.textContent = "Loading service providers...";

        allProviders = await API.getProviders();

        if (allProviders && allProviders.length > 0) {
    displayProviders(allProviders);
} else {
    displayProviders(demoProviders);
}

    } catch (error) {
        console.error("Providers loading failed:", error);
        displayProviders(demoProviders);
    }
}


// ================= DISPLAY PROVIDERS =================

function displayProviders(providers) {

    const container = document.getElementById("providers-container");
    const message = document.getElementById("providers-message");

    if (!container) return;

    container.innerHTML = "";
if (!providers || providers.length === 0) {

    container.innerHTML = `
        <div class="no-results-card">
            <h3>No Services Found</h3>
            <p>Sorry, we couldn't find any matching services.</p>

            <div class="no-results-actions">
                <button type="button" id="retry-search">Retry Search</button>
                <button type="button" id="clear-all-search">Clear All Filters</button>
                <button type="button" id="edit-search">Change Search</button>
                <button type="button" id="edit-location">Change Location</button>
            </div>
        </div>
    `;

    if (message) message.textContent = "";

    document.getElementById("retry-search").addEventListener("click", applyFilters);
    document.getElementById("clear-all-search").addEventListener("click", resetFilters);

    document.getElementById("edit-search").addEventListener("click", function () {
        document.getElementById("service-search").focus();
    });

    document.getElementById("edit-location").addEventListener("click", function () {
        document.getElementById("city-filter").focus();
    });

    return;
}

    providers.forEach(provider => {

        const card = document.createElement("div");
        card.className = "provider-card";

        const heading = document.createElement("h3");
        heading.textContent = provider.businessName || "Service Provider";

        const service = document.createElement("p");
        service.textContent = "Service: " + (provider.serviceName || "Not available");

        const city = document.createElement("p");
        city.textContent = "City: " + (provider.city || "Not available");

        const price = document.createElement("p");
        price.textContent = "Price: ₹" + (provider.price ?? "Not available");

        const rating = document.createElement("p");
        rating.textContent = "Rating: " + (provider.rating ?? "Not rated") + " ★";

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "View Details";

        button.addEventListener("click", function () {
            showProviderDetails(provider);
        });

        card.appendChild(heading);
        if (provider.isDemo) {
    const demoBadge = document.createElement("span");
    demoBadge.textContent = "DEMO PROFILE";
    demoBadge.className = "demo-profile-badge";
    card.appendChild(demoBadge);
}
        card.appendChild(service);
        card.appendChild(city);
        card.appendChild(price);
        card.appendChild(rating);
        card.appendChild(button);

        container.appendChild(card);
    });

    if (message) {
        message.textContent = providers.length + " service providers found.";
    }
}


// ================= SEARCH AND FILTERS =================


function renderActiveFilters() {

    const container = document.getElementById("active-filters");

    if (!container) return;

    container.innerHTML = "";

    const filters = [
        { id: "service-search", type: "search", label: "Search" },
        { id: "city-filter", type: "city", label: "Location" },
        { id: "category-filter", type: "category", label: "Category" },
        { id: "price-filter", type: "price", label: "Price" },
        { id: "rating-filter", type: "rating", label: "Rating" }
    ];

    filters.forEach(filter => {

        const input = document.getElementById(filter.id);

        if (!input || !input.value) return;

        const chip = document.createElement("div");
        chip.className = "active-filter-chip";

        const label = document.createElement("span");

        const selectedText =
            input.tagName === "SELECT"
                ? input.options[input.selectedIndex].textContent
                : input.value;

        label.textContent = filter.label + ": " + selectedText;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "×";

        removeButton.addEventListener("click", function () {
            removeActiveFilter(filter.type);
        });

        chip.appendChild(label);
        chip.appendChild(removeButton);

        container.appendChild(chip);
    });
}


// ================= REMOVE INDIVIDUAL FILTER =================

function removeActiveFilter(type) {

    const filterIds = {
        search: "service-search",
        city: "city-filter",
        category: "category-filter",
        price: "price-filter",
        rating: "rating-filter"
    };

    const input = document.getElementById(filterIds[type]);

    if (!input) return;

    input.value = "";

    applyFilters();
}


// ================= SEARCH AND FILTERS =================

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

        return matchesSearch && matchesCity &&
               matchesCategory && matchesPrice && matchesRating;
    });

    renderActiveFilters();
    const heroSection = document.querySelector(".professionals-hero");

if (heroSection) {
    heroSection.style.display = search ? "none" : "block";
}
    displayProviders(filteredProviders);

}


// ================= RESET FILTERS =================


function resetFilters() {

    document.getElementById("service-search").value = "";
    document.getElementById("city-filter").value = "";
    document.getElementById("category-filter").value = "";
    document.getElementById("price-filter").value = "";
    document.getElementById("rating-filter").value = "";

    renderActiveFilters();
    const heroSection = document.querySelector(".professionals-hero");

if (heroSection) {
    heroSection.style.display = "block";
}
    if (allProviders && allProviders.length > 0) {
    displayProviders(allProviders);
} else {
    displayProviders(demoProviders);
}
}

// ================= PROVIDER DETAILS POPUP =================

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


// ================= CLOSE PROVIDER POPUP =================

function closeProviderDetails() {

    const modal = document.getElementById("provider-modal");

    if (modal) modal.hidden = true;
}


// ================= PROVIDER REGISTRATION =================

function setupProviderForm() {

    const providerForm = document.getElementById("provider-form");
    const message = document.getElementById("provider-message");

    if (!providerForm) return;

    providerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const categoryDropdown = document.getElementById("categoryId");
        const customInput = document.getElementById("custom-category");

        let categoryValue = categoryDropdown.value;

        const priceValue = document.getElementById("price").value;

        if (!categoryValue) {
            message.textContent = "Please select a category.";
            message.style.color = "red";
            return;
        }

        try {

            if (categoryValue === "new") {

                const customCategoryName = customInput.value.trim();

                if (!customCategoryName) {
                    message.textContent = "Please enter a category name.";
                    message.style.color = "red";
                    customInput.focus();
                    return;
                }

                message.textContent = "Saving new category...";
                message.style.color = "blue";

                const savedCategory = await API.addCategory(customCategoryName);

                await loadCategories();

                categoryValue = String(savedCategory.id);
                categoryDropdown.value = categoryValue;

                message.textContent = "Category added. Registering your service...";
                message.style.color = "blue";
            }

            const providerData = {

                businessName: document.getElementById("businessName").value.trim(),
                serviceName: document.getElementById("serviceName").value.trim(),
                categoryId: Number(categoryValue),
                description: document.getElementById("description").value.trim(),
                phone: document.getElementById("phone").value.trim(),
                address: document.getElementById("address").value.trim(),
                city: document.getElementById("city").value.trim(),
                price: priceValue ? Number(priceValue) : null

            };

            const result = await API.addProvider(providerData);

            message.textContent = "Service registered successfully!";
            message.style.color = "green";

            providerForm.reset();

            const customContainer =
                document.getElementById("custom-category-container");

            if (customContainer) customContainer.hidden = true;

            await loadCategories();
            await loadProviders();

            console.log("Provider saved:", result);

        } catch (error) {
            message.textContent = error.message || "Registration failed.";
            message.style.color = "red";
            console.error("Provider registration error:", error);
        }

    });
}


// ================= USER REGISTRATION =================

function setupUserRegistration() {

    const form = document.getElementById("user-register-form");
    const message = document.getElementById("register-message");

    if (!form) return;

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const userData = {
            name: document.getElementById("user-name").value.trim(),
            email: document.getElementById("user-email").value.trim(),
            password: document.getElementById("user-password").value
        };

        try {

            const result = await API.registerUser(userData);

            message.textContent = result.message || "Registration successful!";
            message.style.color = "green";

            form.reset();

        } catch (error) {
            message.textContent = error.message || "User registration failed.";
            message.style.color = "red";
        }

    });
}


// ================= USER LOGIN =================

function setupUserLogin() {

    const form = document.getElementById("user-login-form");
    const message = document.getElementById("login-message");

    if (!form || !message) return;

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;

        try {

            message.textContent = "Logging in...";
            message.style.color = "blue";

            const result = await API.loginUser({
                email: email,
                password: password
            });

            // Store logged-in user and JWT token
            currentUser = result;

            message.textContent = result.message || "Login successful!";
            message.style.color = "green";

            const session = document.getElementById("user-session");
            const userName = document.getElementById("logged-in-user");

            if (userName) {
                userName.textContent = "Welcome, " + (result.name || "User");
            }

            if (session) {
                session.hidden = false;
            }

            form.hidden = true;

        } catch (error) {

            message.textContent = error.message || "Login failed. Please try again.";
            message.style.color = "red";

            console.error("Login error:", error);
        }

    });
}


// ================= USER PROFILE =================

async function loadCurrentUser() {

    try {
        const user = await API.getCurrentUser();
        console.log("Authenticated user:", user);
        return user;
    } catch (error) {
        console.error("Could not load current user:", error);
        throw error;
    }
}


// ================= USER LOGOUT =================

function setupLogout() {

    const button = document.getElementById("logout-button");

    if (!button) return;

    button.addEventListener("click", function () {

        currentUser = null;

        const session = document.getElementById("user-session");
        const loginForm = document.getElementById("user-login-form");
        const email = document.getElementById("login-email");
        const password = document.getElementById("login-password");
        const message = document.getElementById("login-message");

        if (session) session.hidden = true;
        if (loginForm) loginForm.hidden = false;
        if (email) email.value = "";
        if (password) password.value = "";

        if (message) {
            message.textContent = "You have logged out.";
            message.style.color = "green";
        }

    });
}


// ================= INITIALIZE WEBSITE =================

document.addEventListener("DOMContentLoaded", async function () {

    await loadCategories();
    await loadProviders();

    setupCustomCategory();
    setupProviderForm();
    setupUserRegistration();
    setupUserLogin();
    setupLogout();

    const searchButton = document.getElementById("search-button");

    if (searchButton) {
        searchButton.addEventListener("click", applyFilters);
    }

    const searchInput = document.getElementById("service-search");

  if (searchInput) {
    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            applyFilters();
        }
    });
}

    const applyButton = document.getElementById("apply-filters");

    if (applyButton) {
        applyButton.addEventListener("click", applyFilters);
    }

    const resetButton = document.getElementById("reset-filters");

    if (resetButton) {
        resetButton.addEventListener("click", resetFilters);
    }

    const closeButton = document.getElementById("close-provider-modal");

    if (closeButton) {
        closeButton.addEventListener("click", closeProviderDetails);
    }

    const modal = document.getElementById("provider-modal");

    if (modal) {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                closeProviderDetails();
            }
        });
    }

});
