// ===== ENHANCED MENSTYLE E-COMMERCE JAVASCRIPT =====

// ===== GLOBAL VARIABLES & CONFIGURATION =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewed')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let darkMode = localStorage.getItem('darkMode') === 'true';

// Enhanced product data with more details
let products = [
    { 
        id: 1, 
        name: 'Premium Cotton T-Shirt', 
        price: 29.99, 
        image: 'tshirt.jpg', 
        category: 'shirts',
        brand: 'MenStyle',
        colors: ['Black', 'White', 'Gray', 'Navy'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        rating: 4.5,
        reviews: 128,
        inStock: true,
        sale: false,
        description: 'Premium 100% organic cotton t-shirt with comfortable fit.',
        features: ['100% Organic Cotton', 'Pre-shrunk Fabric', 'Reinforced Seams', 'Machine Washable']
    },
    { 
        id: 2, 
        name: 'Designer Slim Jeans', 
        price: 79.99, 
        image: 'jeans.jpg', 
        category: 'pants',
        brand: 'MenStyle',
        colors: ['Blue', 'Black', 'Gray'],
        sizes: ['28', '30', '32', '34', '36', '38'],
        rating: 4.3,
        reviews: 89,
        inStock: true,
        sale: true,
        originalPrice: 99.99,
        description: 'Slim fit designer jeans with premium denim fabric.',
        features: ['Premium Denim', 'Slim Fit', 'Stretch Fabric', 'Fade Resistant']
    },
    { 
        id: 3, 
        name: 'Casual Button Shirt', 
        price: 49.99, 
        image: 'shirt.jpg', 
        category: 'shirts',
        brand: 'MenStyle',
        colors: ['White', 'Blue', 'Light Blue', 'Gray'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        rating: 4.7,
        reviews: 156,
        inStock: true,
        sale: false,
        description: 'Versatile casual button shirt perfect for any occasion.',
        features: ['Cotton Blend', 'Wrinkle Resistant', 'Button Down Collar', 'Easy Care']
    },
    { 
        id: 4, 
        name: 'Sport Jacket', 
        price: 129.99, 
        image: 'jacket.jpg', 
        category: 'jackets',
        brand: 'MenStyle',
        colors: ['Black', 'Navy', 'Gray', 'Brown'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        rating: 4.6,
        reviews: 92,
        inStock: true,
        sale: false,
        description: 'Stylish sport jacket for smart casual occasions.',
        features: ['Water Resistant', 'Breathable Fabric', 'Multiple Pockets', 'Adjustable Cuffs']
    },
    { 
        id: 5, 
        name: 'Classic Polo Shirt', 
        price: 39.99, 
        image: 'polo.jpg', 
        category: 'shirts',
        brand: 'MenStyle',
        colors: ['Navy', 'White', 'Red', 'Green'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        rating: 4.4,
        reviews: 76,
        inStock: false,
        sale: false,
        description: 'Classic polo shirt with timeless design.',
        features: ['Cotton Pique', 'Ribbed Collar', 'Side Vents', 'Classic Fit']
    },
    { 
        id: 6, 
        name: 'Slim Chino Pants', 
        price: 59.99, 
        image: 'chinos.jpg', 
        category: 'pants',
        brand: 'MenStyle',
        colors: ['Khaki', 'Navy', 'Black', 'Olive'],
        sizes: ['28', '30', '32', '34', '36', '38'],
        rating: 4.2,
        reviews: 67,
        inStock: true,
        sale: true,
        originalPrice: 74.99,
        description: 'Comfortable slim chino pants for smart casual wear.',
        features: ['Cotton Twill', 'Slim Fit', 'Flat Front', 'Belt Loops']
    }
];

// Enhanced configuration
const CONFIG = {
    currency: '$',
    taxRate: 0.08,
    shippingRate: 9.99,
    freeShippingThreshold: 75,
    maxRecentlyViewed: 10,
    searchDelay: 300,
    animationDuration: 300,
    notificationTimeout: 3000
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    updateCartCount();
    updateWishlistCount();
    initializeCurrentPage();
    setupEventListeners();
    applyTheme();
    initializeTooltips();
});

function initializeApp() {
    // Check for saved user session
    if (currentUser) {
        updateUserInterface();
    }
    
    // Initialize search suggestions
    initializeSearchSuggestions();
    
    // Setup lazy loading for images
    setupLazyLoading();
    
    // Initialize service worker for offline functionality
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js');
    }
}

// ===== ENHANCED CART FUNCTIONS =====
function addToCart(productId, productName, productPrice, size = 'M', color = 'Black', quantity = 1) {
    const product = products.find(p => p.id === productId);
    if (!product) {
        showNotification('Product not found', 'error');
        return;
    }
    
    if (!product.inStock) {
        showNotification('Product is out of stock', 'error');
        return;
    }
    
    const existingItem = cart.find(item => 
        item.id === productId && item.size === size && item.color === color
    );
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: productPrice,
            quantity: quantity,
            size: size,
            color: color,
            image: product.image,
            addedAt: new Date().toISOString()
        });
    }
    
    saveCart();
    updateCartCount();
    showNotification(`${productName} added to cart!`);
    
    // Add to recently viewed
    addToRecentlyViewed(product);
    
    // Trigger cart animation
    animateCartIcon();
}

function removeFromCart(productId, size, color) {
    cart = cart.filter(item => !(item.id === productId && item.size === size && item.color === color));
    saveCart();
    updateCartCount();
    
    if (isCurrentPage('cart.html')) {
        renderCart();
    }
    
    showNotification('Item removed from cart', 'info');
}

function updateQuantity(productId, size, color, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId, size, color);
        return;
    }
    
    const item = cart.find(item => 
        item.id === productId && item.size === size && item.color === color
    );
    
    if (item) {
        item.quantity = newQuantity;
        saveCart();
        if (isCurrentPage('cart.html')) {
            renderCart();
        }
        updateCartCount();
    }
}

function clearCart() {
    cart = [];
    saveCart();
    updateCartCount();
    showNotification('Cart cleared', 'info');
    
    if (isCurrentPage('cart.html')) {
        renderCart();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function getCartItemCount() {
    return cart.reduce((total, item) => total + item.quantity, 0);
}

// ===== WISHLIST FUNCTIONS =====
function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingIndex = wishlist.findIndex(item => item.id === productId);
    
    if (existingIndex > -1) {
        wishlist.splice(existingIndex, 1);
        showNotification(`${product.name} removed from wishlist`, 'info');
    } else {
        wishlist.push({
            id: productId,
            name: product.name,
            price: product.price,
            image: product.image,
            addedAt: new Date().toISOString()
        });
        showNotification(`${product.name} added to wishlist!`);
    }
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
    updateWishlistButtons();
}

function updateWishlistCount() {
    const wishlistElements = document.querySelectorAll('.wishlist-count');
    wishlistElements.forEach(el => {
        el.textContent = wishlist.length;
    });
}

function updateWishlistButtons() {
    const wishlistButtons = document.querySelectorAll('.wishlist-btn');
    wishlistButtons.forEach(btn => {
        const productId = parseInt(btn.dataset.productId);
        const isInWishlist = wishlist.some(item => item.id === productId);
        btn.classList.toggle('active', isInWishlist);
        btn.innerHTML = isInWishlist ? '❤️' : '🤍';
    });
}

// ===== RECENTLY VIEWED FUNCTIONS =====
function addToRecentlyViewed(product) {
    const existing = recentlyViewed.findIndex(item => item.id === product.id);
    
    if (existing > -1) {
        recentlyViewed.splice(existing, 1);
    }
    
    recentlyViewed.unshift({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        viewedAt: new Date().toISOString()
    });
    
    if (recentlyViewed.length > CONFIG.maxRecentlyViewed) {
        recentlyViewed.pop();
    }
    
    localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
}

// ===== ENHANCED SEARCH FUNCTIONS =====
function initializeSearchSuggestions() {
    const searchBar = document.querySelector('.search-bar');
    if (!searchBar) return;
    
    let searchTimeout;
    const suggestionsContainer = createSearchSuggestions();
    
    searchBar.addEventListener('input', function(e) {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            hideSuggestions();
            return;
        }
        
        searchTimeout = setTimeout(() => {
            showSearchSuggestions(query, suggestionsContainer);
        }, CONFIG.searchDelay);
    });
    
    searchBar.addEventListener('blur', () => {
        setTimeout(() => hideSuggestions(), 200);
    });
}

function createSearchSuggestions() {
    const container = document.createElement('div');
    container.className = 'search-suggestions';
    container.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border: 1px solid var(--light-gray);
        border-top: none;
        border-radius: 0 0 var(--border-radius) var(--border-radius);
        box-shadow: var(--shadow-medium);
        max-height: 300px;
        overflow-y: auto;
        z-index: 1000;
        display: none;
    `;
    
    document.querySelector('.search-container').appendChild(container);
    return container;
}

function showSearchSuggestions(query, container) {
    const suggestions = searchProducts(query).slice(0, 5);
    
    if (suggestions.length === 0) {
        hideSuggestions();
        return;
    }
    
    container.innerHTML = suggestions.map(product => `
        <div class="search-suggestion" onclick="selectSearchSuggestion(${product.id})">
            <div class="suggestion-name">${product.name}</div>
            <div class="suggestion-price">${CONFIG.currency}${product.price}</div>
        </div>
    `).join('');
    
    container.style.display = 'block';
}

function hideSuggestions() {
    const container = document.querySelector('.search-suggestions');
    if (container) {
        container.style.display = 'none';
    }
}

function selectSearchSuggestion(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        window.location.href = `product-detail.html?id=${productId}`;
    }
}

function searchProducts(query) {
    return products.filter(product => 
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase()) ||
        product.brand.toLowerCase().includes(query.toLowerCase())
    );
}

// ===== ENHANCED FILTERING & SORTING =====
function applyFilters() {
    let filteredProducts = [...products];
    
    // Category filter
    const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked'))
        .map(cb => cb.value);
    
    if (selectedCategories.length > 0) {
        filteredProducts = filteredProducts.filter(product => 
            selectedCategories.includes(product.category));
    }
    
    // Brand filter
    const selectedBrands = Array.from(document.querySelectorAll('input[name="brand"]:checked'))
        .map(cb => cb.value);
    
    if (selectedBrands.length > 0) {
        filteredProducts = filteredProducts.filter(product => 
            selectedBrands.map(b => b.toLowerCase()).includes(product.brand.toLowerCase()));
    }
    
    // Price filter
    const maxPrice = document.getElementById('price-range')?.value || 200;
    filteredProducts = filteredProducts.filter(product => product.price <= maxPrice);
    
    // Size filter
    const selectedSizes = Array.from(document.querySelectorAll('.size-option.active'))
        .map(el => el.textContent.trim());
    
    if (selectedSizes.length > 0) {
        filteredProducts = filteredProducts.filter(product => 
            product.sizes.some(size => selectedSizes.includes(size)));
    }
    
    // In stock filter
    const inStockOnly = document.querySelector('input[name="inStock"]')?.checked;
    if (inStockOnly) {
        filteredProducts = filteredProducts.filter(product => product.inStock);
    }
    
    // Sale items filter
    const saleOnly = document.querySelector('input[name="sale"]')?.checked;
    if (saleOnly) {
        filteredProducts = filteredProducts.filter(product => product.sale);
    }
    
    renderProducts(filteredProducts);
    updateResultsCount(filteredProducts.length);
}

function updateResultsCount(count) {
    const resultsCount = document.querySelector('.results-count');
    if (resultsCount) {
        resultsCount.textContent = `${count} items`;
    }
}

function setupAdvancedSorting() {
    const sortSelect = document.getElementById('sort-select');
    if (!sortSelect) return;
    
    sortSelect.addEventListener('change', function() {
        const sortBy = this.value;
        let sortedProducts = [...products];
        
        switch(sortBy) {
            case 'price-low':
                sortedProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                sortedProducts.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'rating':
                sortedProducts.sort((a, b) => b.rating - a.rating);
                break;
            case 'newest':
                sortedProducts.sort((a, b) => b.id - a.id);
                break;
            case 'popularity':
                sortedProducts.sort((a, b) => b.reviews - a.reviews);
                break;
            default:
                break;
        }
        
        applyFilters(); // Apply current filters to sorted products
    });
}

// ===== ENHANCED PRODUCT RENDERING =====
function renderProducts(productsToRender) {
    const productGrid = document.querySelector('.product-grid');
    if (!productGrid) return;
    
    if (productsToRender.length === 0) {
        productGrid.innerHTML = `
            <div class="no-products">
                <h3>No products found</h3>
                <p>Try adjusting your filters or search terms.</p>
            </div>
        `;
        return;
    }
    
    productGrid.innerHTML = productsToRender.map(product => createProductCard(product)).join('');
    
    // Initialize wishlist buttons
    updateWishlistButtons();
    
    // Initialize quick view buttons
    setupQuickViewButtons();
    
    // Initialize lazy loading for new images
    setupLazyLoading();
}

function createProductCard(product) {
    const isInWishlist = wishlist.some(item => item.id === product.id);
    const discountPercentage = product.sale ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
    
    return `
        <div class="product-card" data-product-id="${product.id}">
            ${product.sale ? `<div class="product-badge sale">-${discountPercentage}%</div>` : ''}
            ${!product.inStock ? '<div class="product-badge out-of-stock">Out of Stock</div>' : ''}
            
            <div class="product-image">
                <img src="assets/images/${product.image}" alt="${product.name}" loading="lazy" 
                     onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSI+CiAgICA8cGF0aCBkPSJNNiAyTDMgNlYyMEMzIDIxLjEgMy44OSAyMiA1IDIySDE5QzIwLjEgMjIgMjEgMjEuMSAyMSAyMFY2TDE4IDJINloiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjIiLz4KICAgIDxwb2x5bGluZSBwb2ludHM9IjMsNiAyMSw2IiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIi8+CiAgICA8cGF0aCBkPSJNMTYgMTBDMTYgMTEuMTA0NiAxNS4xMDQ2IDEyIDE0IDEyQzEyLjg5NTQgMTIgMTIgMTEuMTA0NiAxMiAxMCIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K'">
                
                <div class="product-overlay">
                    <button class="quick-view-btn" onclick="openQuickView(${product.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M1 12C1 12 5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" stroke-width="2"/>
                            <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        Quick View
                    </button>
                    <button class="wishlist-btn ${isInWishlist ? 'active' : ''}" 
                            onclick="toggleWishlist(${product.id})" 
                            data-product-id="${product.id}">
                        ${isInWishlist ? '❤️' : '🤍'}
                    </button>
                </div>
            </div>
            
            <div class="product-info">
                <div class="product-brand">${product.brand}</div>
                <h3 class="product-name">${product.name}</h3>
                
                <div class="product-rating">
                    <div class="stars">${generateStars(product.rating)}</div>
                    <span class="review-count">(${product.reviews})</span>
                </div>
                
                <div class="product-pricing">
                    ${product.sale && product.originalPrice ? 
                        `<span class="original-price">${CONFIG.currency}${product.originalPrice}</span>` : ''
                    }
                    <span class="product-price">${CONFIG.currency}${product.price}</span>
                </div>
                
                <div class="product-actions">
                    <button class="add-to-cart-btn ${!product.inStock ? 'disabled' : ''}" 
                            onclick="addToCart(${product.id}, '${product.name}', ${product.price})"
                            ${!product.inStock ? 'disabled' : ''}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <circle cx="8" cy="21" r="1" stroke="currentColor" stroke-width="2"/>
                            <circle cx="19" cy="21" r="1" stroke="currentColor" stroke-width="2"/>
                            <path d="M2.05 2.05H4L6.2 12.6C6.37 13.39 7.06 14 7.9 14H19.1C19.94 14 20.63 13.39 20.8 12.6L22 7H5.12" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                </div>
            </div>
        </div>
    `;
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return '★'.repeat(fullStars) + 
           (hasHalfStar ? '☆' : '') + 
           '☆'.repeat(emptyStars);
}

// ===== QUICK VIEW FUNCTIONALITY =====
function openQuickView(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const modal = createQuickViewModal(product);
    document.body.appendChild(modal);
    
    // Animate modal appearance
    setTimeout(() => modal.classList.add('active'), 10);
    
    // Add to recently viewed
    addToRecentlyViewed(product);
}

function createQuickViewModal(product) {
    const modal = document.createElement('div');
    modal.className = 'quick-view-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeQuickView()"></div>
        <div class="modal-content">
            <button class="modal-close" onclick="closeQuickView()">×</button>
            
            <div class="quick-view-grid">
                <div class="quick-view-image">
                    <img src="assets/images/${product.image}" alt="${product.name}">
                </div>
                
                <div class="quick-view-details">
                    <div class="product-brand">${product.brand}</div>
                    <h2>${product.name}</h2>
                    
                    <div class="product-rating">
                        <div class="stars">${generateStars(product.rating)}</div>
                        <span>(${product.reviews} reviews)</span>
                    </div>
                    
                    <div class="product-pricing">
                        ${product.sale && product.originalPrice ? 
                            `<span class="original-price">${CONFIG.currency}${product.originalPrice}</span>` : ''
                        }
                        <span class="product-price">${CONFIG.currency}${product.price}</span>
                    </div>
                    
                    <div class="product-description">
                        <p>${product.description}</p>
                    </div>
                    
                    <div class="size-selector">
                        <label>Size:</label>
                        <div class="size-options">
                            ${product.sizes.map(size => 
                                `<div class="size-option" onclick="selectSize(this)" data-size="${size}">${size}</div>`
                            ).join('')}
                        </div>
                    </div>
                    
                    <div class="color-selector">
                        <label>Color:</label>
                        <div class="color-options">
                            ${product.colors.map((color, index) => 
                                `<div class="color-option ${index === 0 ? 'active' : ''}" 
                                     onclick="selectColor(this)" 
                                     data-color="${color}"
                                     style="background: ${getColorValue(color)};"
                                     title="${color}"></div>`
                            ).join('')}
                        </div>
                    </div>
                    
                    <div class="modal-actions">
                        <button class="btn-primary" onclick="addToCartFromModal(${product.id}, '${product.name}', ${product.price})">
                            Add to Cart
                        </button>
                        <button class="btn-secondary" onclick="viewFullProduct(${product.id})">
                            View Details
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return modal;
}

function closeQuickView() {
    const modal = document.querySelector('.quick-view-modal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
}

function addToCartFromModal(productId, productName, productPrice) {
    const selectedSize = document.querySelector('.size-option.active')?.dataset.size || 'M';
    const selectedColor = document.querySelector('.color-option.active')?.dataset.color || 'Black';
    
    addToCart(productId, productName, productPrice, selectedSize, selectedColor);
    closeQuickView();
}

function viewFullProduct(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
}

function selectSize(element) {
    document.querySelectorAll('.size-option').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
}

function selectColor(element) {
    document.querySelectorAll('.color-option').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
}

function getColorValue(colorName) {
    const colorMap = {
        'Black': '#000000',
        'White': '#FFFFFF',
        'Gray': '#808080',
        'Navy': '#000080',
        'Blue': '#0000FF',
        'Light Blue': '#ADD8E6',
        'Red': '#FF0000',
        'Green': '#008000',
        'Brown': '#A52A2A',
        'Khaki': '#F0E68C',
        'Olive': '#808000'
    };
    return colorMap[colorName] || '#CCCCCC';
}

// ===== CART PAGE ENHANCEMENTS =====
function renderCart() {
    const cartItemsContainer = document.querySelector('.cart-items-container');
    const cartSummary = document.querySelector('.cart-summary');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        renderEmptyCart(cartItemsContainer);
        return;
    }
    
    cartItemsContainer.innerHTML = cart.map(item => createCartItem(item)).join('');
    updateCartSummary();
    setupCartItemEvents();
}

function createCartItem(item) {
    return `
        <div class="cart-item" data-item-id="${item.id}-${item.size}-${item.color}">
            <div class="cart-item-image">
                <img src="assets/images/${item.image}" alt="${item.name}" loading="lazy">
            </div>
            
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <div class="item-details">
                    <span>Size: ${item.size}</span>
                    <span>Color: ${item.color}</span>
                </div>
                <div class="item-price">${CONFIG.currency}${item.price}</div>
            </div>
            
            <div class="quantity-controls">
                <button class="qty-btn qty-decrease" 
                        onclick="updateQuantity(${item.id}, '${item.size}', '${item.color}', ${item.quantity - 1})">
                    −
                </button>
                <input type="number" class="quantity-input" value="${item.quantity}" 
                       min="1" max="10"
                       onchange="updateQuantityFromInput(${item.id}, '${item.size}', '${item.color}', this.value)">
                <button class="qty-btn qty-increase" 
                        onclick="updateQuantity(${item.id}, '${item.size}', '${item.color}', ${item.quantity + 1})">
                    +
                </button>
            </div>
            
            <div class="item-total">
                ${CONFIG.currency}${(item.price * item.quantity).toFixed(2)}
            </div>
            
            <div class="item-actions">
                <button class="wishlist-btn" onclick="moveToWishlist(${item.id}, '${item.size}', '${item.color}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M20.84 4.61C20.3292 4.099 19.7228 3.69364 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69364 13.5708 4.099 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.5783 8.50903 2.9987 7.05 2.9987C5.59096 2.9987 4.19169 3.5783 3.16 4.61C2.1283 5.64169 1.5487 7.04096 1.5487 8.5C1.5487 9.95903 2.1283 11.3583 3.16 12.39L12 21.23L20.84 12.39C21.351 11.8792 21.7563 11.2728 22.0329 10.6053C22.3095 9.93789 22.4518 9.22248 22.4518 8.5C22.4518 7.77752 22.3095 7.06211 22.0329 6.39467C21.7563 5.72723 21.351 5.1208 20.84 4.61V4.61Z" stroke="currentColor" stroke-width="2"/>
                    </svg>
                </button>
                
                <button class="remove-btn" onclick="removeFromCart(${item.id}, '${item.size}', '${item.color}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <polyline points="3,6 5,6 21,6" stroke="currentColor" stroke-width="2"/>
                        <path d="M19 6V20C19 21 18 22 17 22H7C6 22 5 21 5 20V6M8 6V4C8 3 9 2 10 2H14C15 2 16 3 16 4V6" stroke="currentColor" stroke-width="2"/>
                        <line x1="10" y1="11" x2="10" y2="17" stroke="currentColor" stroke-width="2"/>
                        <line x1="14" y1="11" x2="14" y2="17" stroke="currentColor" stroke-width="2"/>
                    </svg>
                </button>
            </div>
        </div>
    `;
}

function updateQuantityFromInput(productId, size, color, value) {
    const quantity = parseInt(value);
    if (quantity > 0 && quantity <= 10) {
        updateQuantity(productId, size, color, quantity);
    }
}

function moveToWishlist(productId, size, color) {
    const item = cart.find(item => item.id === productId && item.size === size && item.color === color);
    if (item) {
        toggleWishlist(productId);
        removeFromCart(productId, size, color);
        showNotification('Item moved to wishlist');
    }
}

function renderEmptyCart(container) {
    container.innerHTML = `
        <div class="empty-cart">
            <div class="empty-cart-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                    <circle cx="8" cy="21" r="1" stroke="currentColor" stroke-width="2"/>
                    <circle cx="19" cy="21" r="1" stroke="currentColor" stroke-width="2"/>
                    <path d="M2.05 2.05H4L6.2 12.6C6.37 13.39 7.06 14 7.9 14H19.1C19.94 14 20.63 13.39 20.8 12.6L22 7H5.12" stroke="currentColor" stroke-width="2"/>
                </svg>
            </div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added any items to your cart yet.</p>
            <div class="empty-cart-actions">
                <a href="products.html" class="btn-primary">Start Shopping</a>
                ${recentlyViewed.length > 0 ? '<button class="btn-secondary" onclick="showRecentlyViewed()">View Recently Viewed</button>' : ''}
            </div>
        </div>
    `;
}

function updateCartSummary() {
    const subtotal = getCartTotal();
    const shipping = subtotal >= CONFIG.freeShippingThreshold ? 0 : CONFIG.shippingRate;
    const tax = subtotal * CONFIG.taxRate;
    const total = subtotal + shipping + tax;
    
    const summaryElements = {
        subtotal: document.querySelector('.summary-subtotal'),
        shipping: document.querySelector('.summary-shipping'),
        tax: document.querySelector('.summary-tax'),
        total: document.querySelector('.summary-total-amount')
    };
    
    if (summaryElements.subtotal) summaryElements.subtotal.textContent = `${CONFIG.currency}${subtotal.toFixed(2)}`;
    if (summaryElements.shipping) {
        summaryElements.shipping.textContent = shipping === 0 ? 'FREE' : `${CONFIG.currency}${shipping.toFixed(2)}`;
    }
    if (summaryElements.tax) summaryElements.tax.textContent = `${CONFIG.currency}${tax.toFixed(2)}`;
    if (summaryElements.total) summaryElements.total.textContent = `${CONFIG.currency}${total.toFixed(2)}`;
    
    // Update free shipping progress
    updateFreeShippingProgress(subtotal);
}

function updateFreeShippingProgress(subtotal) {
    const progressContainer = document.querySelector('.free-shipping-progress');
    if (!progressContainer) return;
    
    if (subtotal >= CONFIG.freeShippingThreshold) {
        progressContainer.innerHTML = `
            <div class="shipping-message success">
                🎉 You've qualified for free shipping!
            </div>
        `;
    } else {
        const remaining = CONFIG.freeShippingThreshold - subtotal;
        const progress = (subtotal / CONFIG.freeShippingThreshold) * 100;
        
        progressContainer.innerHTML = `
            <div class="shipping-message">
                Add ${CONFIG.currency}${remaining.toFixed(2)} more for free shipping
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
        `;
    }
}

// ===== PROMO CODE SYSTEM =====
const promoCodes = {
    'WELCOME10': { discount: 0.1, type: 'percentage', minOrder: 0 },
    'SAVE20': { discount: 0.2, type: 'percentage', minOrder: 100 },
    'FREESHIP': { discount: CONFIG.shippingRate, type: 'fixed', minOrder: 0 },
    'FIRST25': { discount: 0.25, type: 'percentage', minOrder: 75 }
};

let appliedPromo = null;

function applyPromoCode() {
    const promoInput = document.getElementById('promo-code');
    const promoCode = promoInput?.value.trim().toUpperCase();
    
    if (!promoCode) {
        showNotification('Please enter a promo code', 'error');
        return;
    }
    
    const promo = promoCodes[promoCode];
    if (!promo) {
        showNotification('Invalid promo code', 'error');
        return;
    }
    
    const subtotal = getCartTotal();
    if (subtotal < promo.minOrder) {
        showNotification(`Minimum order of ${CONFIG.currency}${promo.minOrder} required for this promo code`, 'error');
        return;
    }
    
    appliedPromo = { code: promoCode, ...promo };
    updateCartSummary();
    showPromoSuccess(promoCode, promo);
    
    promoInput.value = '';
}

function removePromoCode() {
    appliedPromo = null;
    updateCartSummary();
    showNotification('Promo code removed', 'info');
}

function showPromoSuccess(code, promo) {
    const discount = promo.type === 'percentage' ? 
        `${(promo.discount * 100)}% off` : 
        `${CONFIG.currency}${promo.discount} off`;
    
    showNotification(`Promo code "${code}" applied! ${discount}`, 'success');
}

// ===== THEME SYSTEM =====
function toggleDarkMode() {
    darkMode = !darkMode;
    localStorage.setItem('darkMode', darkMode);
    applyTheme();
    showNotification(`${darkMode ? 'Dark' : 'Light'} mode enabled`, 'info');
}

function applyTheme() {
    if (darkMode) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    
    updateThemeButton();
}

function updateThemeButton() {
    const themeButtons = document.querySelectorAll('.theme-toggle');
    themeButtons.forEach(btn => {
        btn.innerHTML = darkMode ? '☀️' : '🌙';
        btn.title = darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    });
}

// ===== ENHANCED NOTIFICATIONS =====
function showNotification(message, type = 'success', duration = CONFIG.notificationTimeout) {
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach((notif, index) => {
        notif.style.top = `${20 + (index + 1) * 70}px`;
    });
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon">${getNotificationIcon(type)}</div>
            <div class="notification-message">${message}</div>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        max-width: 400px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }
    }, duration);
}

function getNotificationIcon(type) {
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    return icons[type] || icons.info;
}

// ===== UTILITY FUNCTIONS =====
function updateCartCount() {
    const cartCount = getCartItemCount();
    const cartCountElements = document.querySelectorAll('#cart-count, .cart-count');
    cartCountElements.forEach(element => {
        element.textContent = cartCount;
        element.classList.toggle('has-items', cartCount > 0);
    });
}

function animateCartIcon() {
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.classList.add('bounce');
        setTimeout(() => cartIcon.classList.remove('bounce'), 600);
    }
}

function isCurrentPage(pageName) {
    return window.location.pathname.includes(pageName);
}

function setupQuickViewButtons() {
    const quickViewBtns = document.querySelectorAll('.quick-view-btn');
    quickViewBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
        });
    });
}

function setupLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', showTooltip);
        element.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(e) {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = e.target.dataset.tooltip;
    document.body.appendChild(tooltip);
    
    const rect = e.target.getBoundingClientRect();
    tooltip.style.cssText = `
        position: fixed;
        top: ${rect.top - tooltip.offsetHeight - 10}px;
        left: ${rect.left + (rect.width - tooltip.offsetWidth) / 2}px;
        z-index: 10001;
    `;
}

function hideTooltip() {
    const tooltip = document.querySelector('.tooltip');
    if (tooltip) tooltip.remove();
}

// ===== PAGE INITIALIZATION =====
function initializeCurrentPage() {
    const currentPage = window.location.pathname.split('/').pop();
    
    switch(currentPage) {
        case 'products.html':
            initializeProductsPage();
            break;
        case 'product-detail.html':
            initializeProductDetailPage();
            break;
        case 'cart.html':
            initializeCartPage();
            break;
        case 'login.html':
            initializeLoginPage();
            break;
        case 'admin.html':
            initializeAdminPage();
            break;
        case 'index.html':
        case '':
            initializeHomePage();
            break;
    }
}

function initializeHomePage() {
    renderFeaturedProducts();
    setupHeroCarousel();
    loadRecentlyViewed();
}

function renderFeaturedProducts() {
    const featuredProducts = products.filter(p => p.rating >= 4.3).slice(0, 4);
    renderProducts(featuredProducts);
}

function setupHeroCarousel() {
    // Hero carousel implementation
    const heroes = [
        {
            title: "New Collection 2024",
            subtitle: "Discover the latest trends in men's fashion",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        },
        {
            title: "Summer Sale",
            subtitle: "Up to 50% off on selected items",
            background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
        },
        {
            title: "Premium Quality",
            subtitle: "Crafted with care for the modern man",
            background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
        }
    ];
    
    let currentHero = 0;
    const heroElement = document.querySelector('.hero');
    
    if (heroElement) {
        setInterval(() => {
            currentHero = (currentHero + 1) % heroes.length;
            const hero = heroes[currentHero];
            heroElement.style.background = hero.background;
            heroElement.querySelector('.hero-title').textContent = hero.title;
            heroElement.querySelector('.hero-subtitle').textContent = hero.subtitle;
        }, 5000);
    }
}

function loadRecentlyViewed() {
    if (recentlyViewed.length === 0) return;
    
    const container = document.querySelector('.recently-viewed');
    if (!container) return;
    
    container.innerHTML = `
        <h3>Recently Viewed</h3>
        <div class="product-grid">
            ${recentlyViewed.slice(0, 4).map(item => {
                const product = products.find(p => p.id === item.id);
                return product ? createProductCard(product) : '';
            }).join('')}
        </div>
    `;
}

function initializeProductsPage() {
    renderProducts(products);
    setupFilters();
    setupAdvancedSorting();
    setupInfiniteScroll();
}

function setupFilters() {
    // Category filters
    const categoryFilters = document.querySelectorAll('input[name="category"]');
    categoryFilters.forEach(filter => {
        filter.addEventListener('change', applyFilters);
    });
    
    // Brand filters
    const brandFilters = document.querySelectorAll('input[name="brand"]');
    brandFilters.forEach(filter => {
        filter.addEventListener('change', applyFilters);
    });
    
    // Size filters
    const sizeOptions = document.querySelectorAll('.size-option');
    sizeOptions.forEach(option => {
        option.addEventListener('click', function() {
            this.classList.toggle('active');
            applyFilters();
        });
    });
    
    // Price range
    const priceRange = document.getElementById('price-range');
    if (priceRange) {
        priceRange.addEventListener('input', function() {
            document.querySelector('.price-display').textContent = `${this.value}`;
            applyFilters();
        });
    }
    
    // Advanced filters
    setupAdvancedFilters();
}

function setupAdvancedFilters() {
    // Rating filter
    const ratingFilter = document.getElementById('rating-filter');
    if (ratingFilter) {
        ratingFilter.addEventListener('change', applyFilters);
    }
    
    // In stock filter
    const inStockFilter = document.getElementById('in-stock-filter');
    if (inStockFilter) {
        inStockFilter.addEventListener('change', applyFilters);
    }
    
    // Sale items filter
    const saleFilter = document.getElementById('sale-filter');
    if (saleFilter) {
        saleFilter.addEventListener('change', applyFilters);
    }
}

function setupInfiniteScroll() {
    let currentPage = 1;
    const itemsPerPage = 12;
    let allProducts = [...products];
    
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && allProducts.length > currentPage * itemsPerPage) {
            loadMoreProducts();
        }
    });
    
    const sentinel = document.createElement('div');
    sentinel.className = 'scroll-sentinel';
    document.querySelector('.main-content').appendChild(sentinel);
    observer.observe(sentinel);
    
    function loadMoreProducts() {
        const start = currentPage * itemsPerPage;
        const end = start + itemsPerPage;
        const newProducts = allProducts.slice(start, end);
        
        if (newProducts.length > 0) {
            const productGrid = document.querySelector('.product-grid');
            newProducts.forEach(product => {
                productGrid.innerHTML += createProductCard(product);
            });
            currentPage++;
        }
    }
}

function initializeProductDetailPage() {
    loadProductDetails();
    setupProductGallery();
    setupSizeColorSelectors();
    setupQuantityControls();
    setupProductTabs();
    loadRelatedProducts();
    setupReviewSystem();
}

function loadProductDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    if (productId) {
        const product = products.find(p => p.id === productId);
        if (product) {
            populateProductDetails(product);
            addToRecentlyViewed(product);
        } else {
            window.location.href = '404.html';
        }
    }
}

function populateProductDetails(product) {
    document.title = `${product.name} - MenStyle`;
    
    const elements = {
        title: document.querySelector('.product-title'),
        price: document.querySelector('.product-price-large'),
        description: document.querySelector('.product-description p'),
        rating: document.querySelector('.stars'),
        reviewCount: document.querySelector('.review-count')
    };
    
    if (elements.title) elements.title.textContent = product.name;
    if (elements.price) elements.price.textContent = `${CONFIG.currency}${product.price}`;
    if (elements.description) elements.description.textContent = product.description;
    if (elements.rating) elements.rating.innerHTML = generateStars(product.rating);
    if (elements.reviewCount) elements.reviewCount.textContent = `(${product.reviews} reviews)`;
    
    // Populate sizes and colors
    populateSizeOptions(product.sizes);
    populateColorOptions(product.colors);
    populateProductFeatures(product.features);
}

function populateSizeOptions(sizes) {
    const sizeContainer = document.querySelector('.size-options');
    if (sizeContainer) {
        sizeContainer.innerHTML = sizes.map((size, index) => 
            `<div class="size-option-large ${index === 1 ? 'active' : ''}" onclick="selectProductSize(this)" data-size="${size}">${size}</div>`
        ).join('');
    }
}

function populateColorOptions(colors) {
    const colorContainer = document.querySelector('.color-options');
    if (colorContainer) {
        colorContainer.innerHTML = colors.map((color, index) => 
            `<div class="color-option ${index === 0 ? 'active' : ''}" 
                 onclick="selectProductColor(this)" 
                 data-color="${color}"
                 style="background: ${getColorValue(color)};"
                 title="${color}"></div>`
        ).join('');
    }
}

function populateProductFeatures(features) {
    const featuresContainer = document.querySelector('.product-features ul');
    if (featuresContainer) {
        featuresContainer.innerHTML = features.map(feature => `<li>${feature}</li>`).join('');
    }
}

function selectProductSize(element) {
    document.querySelectorAll('.size-option-large').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
}

function selectProductColor(element) {
    document.querySelectorAll('.color-option').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
}

function setupProductGallery() {
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.querySelector('.main-image');
    
    thumbnails.forEach((thumb, index) => {
        thumb.addEventListener('click', function() {
            thumbnails.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            // In a real implementation, change main image source
        });
    });
}

function setupQuantityControls() {
    const decreaseBtn = document.querySelector('.qty-decrease');
    const increaseBtn = document.querySelector('.qty-increase');
    const quantityDisplay = document.querySelector('.quantity-display');
    
    if (decreaseBtn && increaseBtn && quantityDisplay) {
        let quantity = 1;
        
        decreaseBtn.addEventListener('click', function() {
            if (quantity > 1) {
                quantity--;
                quantityDisplay.textContent = quantity;
            }
        });
        
        increaseBtn.addEventListener('click', function() {
            if (quantity < 10) {
                quantity++;
                quantityDisplay.textContent = quantity;
            }
        });
    }
}

function setupProductTabs() {
    const tabs = document.querySelectorAll('.product-tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const target = this.dataset.tab;
            
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            
            this.classList.add('active');
            document.querySelector(`[data-content="${target}"]`).classList.add('active');
        });
    });
}

function loadRelatedProducts() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    const currentProduct = products.find(p => p.id === productId);
    
    if (currentProduct) {
        const relatedProducts = products
            .filter(p => p.id !== productId && p.category === currentProduct.category)
            .slice(0, 4);
        
        const relatedGrid = document.querySelector('.related-products .product-grid');
        if (relatedGrid) {
            relatedGrid.innerHTML = relatedProducts.map(product => createProductCard(product)).join('');
        }
    }
}

function setupReviewSystem() {
    const reviewForm = document.querySelector('.review-form');
    if (reviewForm) {
        reviewForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitReview();
        });
    }
    
    setupStarRating();
}

function setupStarRating() {
    const stars = document.querySelectorAll('.star-rating .star');
    stars.forEach((star, index) => {
        star.addEventListener('click', function() {
            const rating = index + 1;
            stars.forEach((s, i) => {
                s.classList.toggle('active', i < rating);
            });
            this.closest('.star-rating').dataset.rating = rating;
        });
    });
}

function submitReview() {
    const rating = document.querySelector('.star-rating').dataset.rating;
    const comment = document.querySelector('.review-comment').value;
    const name = document.querySelector('.reviewer-name').value;
    
    if (!rating || !comment || !name) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    // In a real app, this would be sent to a server
    showNotification('Thank you for your review!', 'success');
    document.querySelector('.review-form').reset();
}

function initializeCartPage() {
    renderCart();
    setupPromoCode();
    setupCheckoutProcess();
    displayCartRecommendations();
}

function setupPromoCode() {
    const promoButton = document.querySelector('.apply-promo-btn');
    const promoInput = document.getElementById('promo-code');
    
    if (promoButton) {
        promoButton.addEventListener('click', applyPromoCode);
    }
    
    if (promoInput) {
        promoInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                applyPromoCode();
            }
        });
    }
}

function setupCheckoutProcess() {
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                showNotification('Your cart is empty', 'error');
                return;
            }
            
            if (!currentUser) {
                showNotification('Please log in to continue', 'warning');
                window.location.href = 'login.html?redirect=checkout';
                return;
            }
            
            initiateCheckout();
        });
    }
}

function initiateCheckout() {
    showNotification('Redirecting to secure checkout...', 'info');
    // In a real app, redirect to checkout page
    setTimeout(() => {
        try {
            // Clear cart and persist
            localStorage.setItem('cart', JSON.stringify([]));
            cart = [];
            // Re-render cart and summary if functions exist
            if (typeof renderCart === 'function') try { renderCart(); } catch(e){}
            if (typeof updateCartSummary === 'function') try { updateCartSummary(); } catch(e){}
            if (typeof updateCartCount === 'function') try { updateCartCount(); } catch(e){}
            // Notify success
            if (typeof showNotification === 'function') {
                showNotification('Order placed successfully!', 'success');
            } else {
                alert('Order placed successfully!');
            }
        } catch(err) { alert('Order placed successfully!'); }
    }, 1000);
}

function displayCartRecommendations() {
    if (cart.length === 0) return;
    
    const cartCategories = [...new Set(cart.map(item => {
        const product = products.find(p => p.id === item.id);
        return product ? product.category : null;
    }))];
    
    const recommendations = products
        .filter(p => !cart.some(item => item.id === p.id) && cartCategories.includes(p.category))
        .slice(0, 3);
    
    if (recommendations.length > 0) {
        const recommendationsContainer = document.querySelector('.cart-recommendations');
        if (recommendationsContainer) {
            recommendationsContainer.innerHTML = `
                <h3>You might also like</h3>
                <div class="recommendations-grid">
                    ${recommendations.map(product => createProductCard(product)).join('')}
                </div>
            `;
        }
    }
}

function setupCartItemEvents() {
    // Setup quantity input validation
    const quantityInputs = document.querySelectorAll('.quantity-input');
    quantityInputs.forEach(input => {
        input.addEventListener('blur', function() {
            const value = parseInt(this.value);
            if (isNaN(value) || value < 1) {
                this.value = 1;
            } else if (value > 10) {
                this.value = 10;
            }
        });
    });
}

// ===== ADMIN DASHBOARD ENHANCEMENTS =====
function initializeAdminPage() {
    renderAdminStats();
    renderRecentOrders();
    setupAdminCharts();
    setupAdminFilters();
    initializeProductManagement();
}

function renderAdminStats() {
    const stats = calculateAdminStats();
    updateStatCards(stats);
}

function calculateAdminStats() {
    // Mock data - in real app, fetch from API
    const thisMonth = {
        sales: 12450,
        orders: 156,
        customers: 234,
        products: products.length
    };
    
    const lastMonth = {
        sales: 11200,
        orders: 144,
        customers: 203,
        products: products.length - 3
    };
    
    return {
        totalSales: {
            value: thisMonth.sales,
            change: ((thisMonth.sales - lastMonth.sales) / lastMonth.sales * 100).toFixed(1)
        },
        totalOrders: {
            value: thisMonth.orders,
            change: ((thisMonth.orders - lastMonth.orders) / lastMonth.orders * 100).toFixed(1)
        },
        totalCustomers: {
            value: thisMonth.customers,
            change: ((thisMonth.customers - lastMonth.customers) / lastMonth.customers * 100).toFixed(1)
        },
        totalProducts: {
            value: thisMonth.products,
            change: ((thisMonth.products - lastMonth.products) / lastMonth.products * 100).toFixed(1)
        }
    };
}

function updateStatCards(stats) {
    const cards = {
        sales: document.querySelector('.stat-sales'),
        orders: document.querySelector('.stat-orders'),
        customers: document.querySelector('.stat-customers'),
        products: document.querySelector('.stat-products')
    };
    
    Object.entries(cards).forEach(([key, card]) => {
        if (card && stats[`total${key.charAt(0).toUpperCase() + key.slice(1)}`]) {
            const stat = stats[`total${key.charAt(0).toUpperCase() + key.slice(1)}`];
            const valueElement = card.querySelector('.stat-value');
            const changeElement = card.querySelector('.stat-change');
            
            if (valueElement) {
                valueElement.textContent = key === 'sales' ? 
                    `${CONFIG.currency}${stat.value.toLocaleString()}` : 
                    stat.value.toLocaleString();
            }
            
            if (changeElement) {
                const isPositive = parseFloat(stat.change) >= 0;
                changeElement.className = `stat-change ${isPositive ? 'positive' : 'negative'}`;
                changeElement.innerHTML = `
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <polyline points="${isPositive ? '23 6 13.5 15.5 8.5 10.5 1 18' : '23 18 13.5 8.5 8.5 13.5 1 6'}" stroke="currentColor" stroke-width="2"/>
                        <polyline points="${isPositive ? '17 6 23 6 23 12' : '17 18 23 18 23 12'}" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    ${isPositive ? '+' : ''}${stat.change}% from last month
                `;
            }
        }
    });
}

function renderRecentOrders() {
    const orders = generateMockOrders();
    const ordersContainer = document.querySelector('.orders-list');
    
    if (ordersContainer) {
        ordersContainer.innerHTML = orders.map(order => `
            <div class="table-row">
                <div class="order-id">#${order.id}</div>
                <div>${order.customer}</div>
                <div>${formatDate(order.date)}</div>
                <div>${CONFIG.currency}${order.amount.toFixed(2)}</div>
                <div>
                    <span class="order-status status-${order.status}">
                        ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                </div>
                <div>
                    <button class="view-btn" onclick="viewOrder('${order.id}')">View</button>
                </div>
            </div>
        `).join('');
    }
}

function generateMockOrders() {
    return [
        { id: '1001', customer: 'John Doe', date: new Date(), amount: 129.99, status: 'shipped' },
        { id: '1002', customer: 'Jane Smith', date: new Date(Date.now() - 86400000), amount: 89.50, status: 'pending' },
        { id: '1003', customer: 'Mike Johnson', date: new Date(Date.now() - 172800000), amount: 199.99, status: 'delivered' },
        { id: '1004', customer: 'Sarah Wilson', date: new Date(Date.now() - 259200000), amount: 149.99, status: 'processing' },
        { id: '1005', customer: 'Tom Brown', date: new Date(Date.now() - 345600000), amount: 79.99, status: 'shipped' }
    ];
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(date);
}

function viewOrder(orderId) {
    showNotification(`Loading order #${orderId}...`, 'info');
    // In a real app, this would open an order detail modal or page
    setTimeout(() => {
        showOrderModal(orderId);
    }, 500);
}

function showOrderModal(orderId) {
    // Implementation for order details modal
    showNotification(`Order #${orderId} details loaded`, 'success');
}

function setupAdminCharts() {
    // Setup charts for sales, orders, etc.
    // This would integrate with Chart.js or similar library
    console.log('Admin charts initialized');
}

function setupAdminFilters() {
    const dateFilters = document.querySelectorAll('.admin-date-filter');
    dateFilters.forEach(filter => {
        filter.addEventListener('change', function() {
            filterAdminData(this.value);
        });
    });
}

function filterAdminData(timeframe) {
    // Filter admin dashboard data based on timeframe
    console.log(`Filtering admin data for: ${timeframe}`);
}

function initializeProductManagement() {
    setupProductCRUD();
}

function setupProductCRUD() {
    // Setup Create, Read, Update, Delete operations for products
    const addProductBtn = document.querySelector('.add-product-btn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', showAddProductModal);
    }
}

function showAddProductModal() {
    // Implementation for add product modal
    showNotification('Add product modal opened', 'info');
}

// ===== EVENT LISTENERS SETUP =====
function setupEventListeners() {
    setupNavigationEvents();
    setupSearchEvents();
    setupMobileMenuEvents();
    setupGlobalEvents();
}

function setupNavigationEvents() {
    // Theme toggle
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleDarkMode);
    }
    
    // Navigation links with analytics
    const navLinks = document.querySelectorAll('.nav-item');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            trackNavigation(this.textContent.trim());
        });
    });
}

function setupSearchEvents() {
    const searchBar = document.querySelector('.search-bar');
    if (searchBar) {
        let searchTimeout;
        
        searchBar.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const query = this.value.trim();
            
            if (query.length > 2) {
                searchTimeout = setTimeout(() => {
                    performSearch(query);
                }, CONFIG.searchDelay);
            } else if (query.length === 0 && isCurrentPage('products.html')) {
                renderProducts(products);
            }
        });
        
        searchBar.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && this.value.trim()) {
                e.preventDefault();
                window.location.href = `products.html?search=${encodeURIComponent(this.value.trim())}`;
            }
        });
    }
}

function setupMobileMenuEvents() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('mobile-active');
            this.classList.toggle('active');
            document.body.classList.toggle('menu-open');
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                navMenu.classList.remove('mobile-active');
                mobileMenuToggle.classList.remove('active');
                document.body.classList.remove('menu-open');
            }
        });
    }
}

function setupGlobalEvents() {
    // Global keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Search shortcut (Ctrl/Cmd + K)
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchBar = document.querySelector('.search-bar');
            if (searchBar) searchBar.focus();
        }
        
        // Cart shortcut (Ctrl/Cmd + Shift + C)
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') {
            e.preventDefault();
            window.location.href = 'cart.html';
        }
        
        // Escape key closes modals
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal, .quick-view-modal');
            modals.forEach(modal => {
                if (modal.classList.contains('active')) {
                    closeQuickView();
                }
            });
        }
    });
    
    // Page visibility change handling
    document.addEventListener('visibilitychange', function() {
        if (document.visibilityState === 'visible') {
            // Refresh cart count and other dynamic content
            updateCartCount();
            updateWishlistCount();
        }
    });
    
    // Online/offline status
    window.addEventListener('online', function() {
        showNotification('Connection restored', 'success');
    });
    
    window.addEventListener('offline', function() {
        showNotification('You are offline', 'warning');
    });
}

// ===== ANALYTICS & TRACKING =====
function trackNavigation(section) {
    // Track navigation for analytics
    console.log(`Navigation: ${section}`);
}

function trackPurchase(items, total) {
    // Track purchase for analytics
    console.log(`Purchase: ${items.length} items, ${total}`);
}

function trackSearch(query, results) {
    // Track search for analytics
    console.log(`Search: "${query}" - ${results} results`);
}

function performSearch(query) {
    const results = searchProducts(query);
    trackSearch(query, results.length);
    
    if (isCurrentPage('products.html')) {
        renderProducts(results);
        updateResultsCount(results.length);
    }
}

// ===== INITIALIZATION STYLES =====
const enhancedStyles = `
    .product-badge {
        position: absolute;
        top: 10px;
        right: 10px;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 0.8rem;
        font-weight: 600;
        z-index: 2;
    }
    
    .product-badge.sale {
        background: var(--primary-red);
        color: white;
    }
    
    .product-badge.out-of-stock {
        background: var(--medium-gray);
        color: white;
    }
    
    .product-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .product-card:hover .product-overlay {
        opacity: 1;
    }
    
    .quick-view-btn {
        background: white;
        color: var(--text-dark);
        padding: 8px 12px;
        border-radius: var(--border-radius);
        font-size: 0.9rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 500;
    }
    
    .wishlist-btn {
        background: white;
        border: none;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        cursor: pointer;
    }
    
    .wishlist-btn.active {
        background: var(--primary-red);
        color: white;
    }
    
    .cart-icon.bounce {
        animation: bounce 0.6s ease;
    }
    
    @keyframes bounce {
        0%, 20%, 60%, 100% { transform: translateY(0); }
        40% { transform: translateY(-10px); }
        80% { transform: translateY(-5px); }
    }
    
    .quick-view-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10000;
        opacity: 0;
        visibility: hidden;
    }
    
    .quick-view-modal.active {
        opacity: 1;
        visibility: visible;
    }
    
    .modal-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.8);
    }
    
    .modal-content {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        border-radius: var(--border-radius-large);
        max-width: 900px;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: var(--shadow-heavy);
    }
    
    .modal-close {
        position: absolute;
        top: 15px;
        right: 15px;
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        z-index: 1;
        color: var(--text-medium);
    }
    
    .quick-view-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        padding: 2rem;
    }
    
    .quick-view-image img {
        width: 100%;
        height: 300px;
        object-fit: cover;
        border-radius: var(--border-radius);
    }
    
    .modal-actions {
        display: flex;
        gap: 1rem;
        margin-top: 1.5rem;
    }
    
    .modal-actions button {
        flex: 1;
        padding: 12px 20px;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 1rem 1.5rem;
        background: white;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-heavy);
        border-left: 4px solid var(--primary-blue);
    }
    
    .notification-success .notification-content {
        border-left-color: var(--success-green);
    }
    
    .notification-error .notification-content {
        border-left-color: var(--primary-red);
    }
    
    .notification-warning .notification-content {
        border-left-color: var(--warning-orange);
    }
    
    .notification-icon {
        font-size: 1.2rem;
    }
    
    .notification-message {
        flex: 1;
        color: var(--text-dark);
        font-weight: 500;
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 1.2rem;
        color: var(--text-medium);
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .search-suggestions {
        background: white;
        border: 1px solid var(--light-gray);
        border-radius: 0 0 var(--border-radius) var(--border-radius);
        box-shadow: var(--shadow-medium);
        max-height: 300px;
        overflow-y: auto;
        z-index: 1000;
    }
    
    .search-suggestion {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1rem;
        cursor: pointer;
        transition: background-color 0.2s ease;
    }
    
    .search-suggestion:hover {
        background: var(--bg-light);
    }
    
    .suggestion-name {
        font-weight: 500;
        color: var(--text-dark);
    }
    
    .suggestion-price {
        color: var(--primary-red);
        font-weight: 600;
    }
    
    .product-brand {
        font-size: 0.9rem;
        color: var(--text-medium);
        margin-bottom: 0.25rem;
        text-transform: uppercase;
        font-weight: 500;
        letter-spacing: 0.5px;
    }
    
    .product-rating {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
    }
    
    .review-count {
        font-size: 0.9rem;
        color: var(--text-medium);
    }
    
    .product-pricing {
        margin-bottom: 1rem;
    }
    
    .original-price {
        text-decoration: line-through;
        color: var(--text-medium);
        margin-right: 0.5rem;
        font-size: 1rem;
    }
    
    .cart-item {
        border: 1px solid var(--light-gray);
        border-radius: var(--border-radius);
        padding: 1.5rem;
        margin-bottom: 1rem;
        background: white;
        display: grid;
        grid-template-columns: 80px 1fr auto auto auto;
        gap: 1rem;
        align-items: center;
    }
    
    .cart-item-image img {
        width: 80px;
        height: 80px;
        object-fit: cover;
        border-radius: var(--border-radius);
    }
    
    .item-details {
        display: flex;
        gap: 1rem;
        margin: 0.25rem 0;
        font-size: 0.9rem;
        color: var(--text-medium);
    }
    
    .item-price {
        font-size: 0.9rem;
        color: var(--text-medium);
    }
    
    .item-total {
        font-size: 1.2rem;
        font-weight: 600;
        color: var(--primary-red);
    }
    
    .quantity-input {
        width: 60px;
        padding: 8px;
        text-align: center;
        border: 1px solid var(--light-gray);
        border-radius: var(--border-radius);
        font-weight: 600;
    }
    
    .item-actions {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    
    .item-actions .wishlist-btn {
        background: transparent;
        border: 1px solid var(--light-gray);
        padding: 8px;
        border-radius: var(--border-radius);
        color: var(--text-medium);
        width: auto;
        height: auto;
    }
    
    .item-actions .wishlist-btn:hover {
        border-color: var(--primary-red);
        color: var(--primary-red);
    }
    
    .progress-bar {
        width: 100%;
        height: 6px;
        background: var(--light-gray);
        border-radius: 3px;
        overflow: hidden;
        margin-top: 0.5rem;
    }
    
    .progress-fill {
        height: 100%;
        background: var(--success-green);
        transition: width 0.3s ease;
    }
    
    .shipping-message {
        font-size: 0.9rem;
        color: var(--text-medium);
        margin-bottom: 0.5rem;
    }
    
    .shipping-message.success {
        color: var(--success-green);
        font-weight: 600;
    }
    
    .no-products {
        grid-column: 1 / -1;
        text-align: center;
        padding: 4rem 2rem;
        color: var(--text-medium);
    }
    
    .no-products h3 {
        margin-bottom: 1rem;
        font-size: 1.5rem;
    }
    
    .empty-cart-icon {
        margin-bottom: 1.5rem;
        opacity: 0.5;
    }
    
    .empty-cart-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 2rem;
    }
    
    .tooltip {
        background: var(--dark-navy);
        color: white;
        padding: 0.5rem 0.75rem;
        border-radius: var(--border-radius);
        font-size: 0.8rem;
        white-space: nowrap;
        box-shadow: var(--shadow-medium);
        z-index: 10001;
        animation: fadeIn 0.2s ease;
    }
    
    .dark-mode {
        --bg-light: #1a1a1a;
        --bg-white: #2d2d2d;
        --text-dark: #ffffff;
        --text-medium: #cccccc;
        --light-gray: #404040;
        --medium-gray: #606060;
    }
    
    .dark-mode .navbar {
        background: #000000;
    }
    
    .dark-mode .search-bar {
        background: rgba(255,255,255,0.1);
        border-color: rgba(255,255,255,0.2);
    }
    
    .dark-mode .product-card,
    .dark-mode .cart-item,
    .dark-mode .modal-content {
        background: var(--bg-white);
        border-color: var(--light-gray);
    }
    
    @media (max-width: 768px) {
        .quick-view-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
            padding: 1.5rem;
        }
        
        .cart-item {
            grid-template-columns: 60px 1fr auto;
            gap: 0.75rem;
        }
        
        .quantity-controls {
            grid-column: 1 / -1;
            justify-content: center;
            margin-top: 1rem;
        }
        
        .item-actions {
            grid-column: 1 / -1;
            flex-direction: row;
            justify-content: center;
            margin-top: 1rem;
        }
        
        .modal-content {
            margin: 1rem;
            max-width: calc(100% - 2rem);
        }
        
        .search-suggestions {
            position: fixed;
            left: 1rem;
            right: 1rem;
            top: 80px;
        }
    }
`;

// Inject enhanced styles
const styleSheet = document.createElement('style');
styleSheet.textContent = enhancedStyles;
document.head.appendChild(styleSheet);

// ===== LOGIN PAGE ENHANCEMENTS =====
function initializeLoginPage() {
    setupFormTabs();
    setupFormValidation();
    setupSocialLogin();
    checkAuthRedirect();
}

function setupFormTabs() {
    const tabs = document.querySelectorAll('.form-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (!tabs.length || !loginForm || !registerForm) return;
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const isLoginTab = this.textContent.trim() === 'Login';
            
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            if (isLoginTab) {
                loginForm.style.display = 'block';
                loginForm.classList.add('active');
                registerForm.style.display = 'none';
                registerForm.classList.remove('active');
            } else {
                loginForm.style.display = 'none';
                loginForm.classList.remove('active');
                registerForm.style.display = 'block';
                registerForm.classList.add('active');
            }
        });
    });
}

function setupFormValidation() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            if (validateLogin(email, password)) {
                performLogin(email, password);
            }
        });
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            const userData = Object.fromEntries(formData);
            
            if (validateRegistration(userData)) {
                performRegistration(userData);
            }
        });
    }
    
    // Real-time validation
    setupRealtimeValidation();
}

function setupRealtimeValidation() {
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let message = '';
    
    switch(field.type) {
        case 'email':
            if (!value) {
                message = 'Email is required';
                isValid = false;
            } else if (!isValidEmail(value)) {
                message = 'Please enter a valid email';
                isValid = false;
            }
            break;
        
        case 'password':
            if (!value) {
                message = 'Password is required';
                isValid = false;
            } else if (value.length < 6) {
                message = 'Password must be at least 6 characters';
                isValid = false;
            }
            break;
        
        default:
            if (!value) {
                message = 'This field is required';
                isValid = false;
            }
    }
    
    if (!isValid) {
        showFieldError(field, message);
    } else {
        clearFieldError(field);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    clearFieldError(field);
    field.classList.add('error');
    
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    field.parentNode.appendChild(errorElement);
}

function clearFieldError(field) {
    field.classList.remove('error');
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
}

function performLogin(email, password) {
    showLoadingState(true);
    
    // Simulate API call
    setTimeout(() => {
        // Mock authentication
        if (email === 'admin@menstyle.com' && password === 'admin123') {
            loginUser({
                id: 1,
                name: 'Admin User',
                email: email,
                role: 'admin'
            });
            showNotification('Login successful! Welcome back.');
            setTimeout(() => {
                window.location.href = checkRedirect() || 'admin.html';
            }, 1000);
        } else if (password === 'user123') {
            loginUser({
                id: 2,
                name: email.split('@')[0],
                email: email,
                role: 'user'
            });
            showNotification('Login successful! Welcome back.');
            setTimeout(() => {
                window.location.href = checkRedirect() || 'index.html';
            }, 1000);
        } else {
            showNotification('Invalid email or password', 'error');
        }
        
        showLoadingState(false);
    }, 1000);
}

function performRegistration(userData) {
    showLoadingState(true);
    
    // Simulate API call
    setTimeout(() => {
        const user = {
            id: Date.now(),
            name: `${userData.firstName} ${userData.lastName}`,
            email: userData.email,
            role: 'user'
        };
        
        loginUser(user);
        showNotification('Registration successful! Welcome to MenStyle.');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
        
        showLoadingState(false);
    }, 1500);
}

function loginUser(user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    updateUserInterface();
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUserInterface();
    showNotification('Logged out successfully', 'info');
    window.location.href = 'index.html';
}

function updateUserInterface() {
    const loginLinks = document.querySelectorAll('a[href="login.html"]');
    const userMenus = document.querySelectorAll('.user-menu');
    
    if (currentUser) {
        loginLinks.forEach(link => {
            link.textContent = currentUser.name;
            link.href = '#';
            link.addEventListener('click', function(e) {
                e.preventDefault();
                showUserMenu();
            });
        });
    } else {
        loginLinks.forEach(link => {
            link.textContent = 'Login';
            link.href = 'login.html';
        });
    }
}

function showUserMenu() {
    // Implementation for user dropdown menu
    const menu = document.createElement('div');
    menu.className = 'user-dropdown';
    menu.innerHTML = `
        <div class="user-info">
            <strong>${currentUser.name}</strong>
            <div>${currentUser.email}</div>
        </div>
        <hr>
        <a href="#" onclick="viewProfile()">Profile</a>
        <a href="#" onclick="viewOrders()">My Orders</a>
        <a href="cart.html">My Cart</a>
        ${currentUser.role === 'admin' ? '<a href="admin.html">Admin Dashboard</a>' : ''}
        <hr>
        <a href="#" onclick="logoutUser()">Logout</a>
    `;
    
    // Position and show menu
    // Implementation details...
}

function checkRedirect() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('redirect');
}

function checkAuthRedirect() {
    if (currentUser) {
        const redirect = checkRedirect();
        if (redirect) {
            window.location.href = redirect + '.html';
        } else {
            window.location.href = 'index.html';
        }
    }
}

function setupSocialLogin() {
    const socialButtons = document.querySelectorAll('.social-btn');
    socialButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const provider = this.textContent.trim();
            showNotification(`${provider} login not implemented yet`, 'info');
        });
    });
}

function showLoadingState(show) {
    const submitButtons = document.querySelectorAll('button[type="submit"]');
    submitButtons.forEach(btn => {
        if (show) {
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner"></span>Loading...';
        } else {
            btn.disabled = false;
            btn.innerHTML = btn.classList.contains('register') ? 'Create Account' : 'Sign In';
        }
    });
}

function validateLogin(email, password) {
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return false;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email', 'error');
        return false;
    }
    
    return true;
}

function validateRegistration(userData) {
    const { firstName, lastName, email, password, confirmPassword } = userData;
    
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
        showNotification('Please fill in all fields', 'error');
        return false;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email', 'error');
        return false;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return false;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return false;
    }
    
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ===== FINAL INITIALIZATION =====
console.log('Enhanced MenStyle E-commerce Platform Loaded Successfully!');
console.log('Features included: Advanced Cart, Wishlist, Search, Filters, Admin Dashboard, and more!');

// Export functions for global access
window.MenStyleApp = {
    addToCart,
    removeFromCart,
    toggleWishlist,
    openQuickView,
    closeQuickView,
    showNotification,
    toggleDarkMode,
    logoutUser
};