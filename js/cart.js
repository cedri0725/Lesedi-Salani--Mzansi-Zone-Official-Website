// =========================================
// CART FUNCTIONALITY - ENHANCED
// =========================================

// Load cart from localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Global variables
let selectedProduct = null;
let selectedQty = 1;

// =========================================
// ENHANCED RENDER CART FUNCTION
// =========================================
function renderCart() {
    const cartItemsEl = document.getElementById('cart-items');
    const totalItemsEl = document.getElementById('total-items');
    const totalPriceEl = document.getElementById('total-price');
    
    if (!cartItemsEl) return;
    
    cartItemsEl.innerHTML = '';
    let totalItems = 0;
    let totalPrice = 0;

    cart.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'cart-item';
        li.innerHTML = `
            <div class="cart-item-info">
                <strong>${item.name}</strong>
                <div class="cart-item-controls">
                    <button class="qty-btn minus" onclick="updateCartItemQty(${index}, -1)">-</button>
                    <span class="item-qty">${item.qty}</span>
                    <button class="qty-btn plus" onclick="updateCartItemQty(${index}, 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${index})">×</button>
                </div>
                <div class="cart-item-price">R${(item.price * item.qty).toFixed(2)}</div>
            </div>
        `;
        cartItemsEl.appendChild(li);

        totalItems += item.qty;
        totalPrice += item.price * item.qty;
    });

    if (totalItemsEl) totalItemsEl.textContent = totalItems;
    if (totalPriceEl) totalPriceEl.textContent = totalPrice.toFixed(2);
    
    // Update cart icon
    updateCartIcon();
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
}

// =========================================
// NEW: UPDATE CART ITEM QUANTITY
// =========================================
function updateCartItemQty(index, change) {
    if (cart[index]) {
        cart[index].qty += change;
        
        // Remove item if quantity becomes 0 or less
        if (cart[index].qty <= 0) {
            cart.splice(index, 1);
        }
        
        renderCart();
    }
}

// =========================================
// NEW: REMOVE ITEM FROM CART
// =========================================
function removeFromCart(index) {
    if (cart[index]) {
        cart.splice(index, 1);
        renderCart();
    }
}

// =========================================
// NEW: UPDATE CART ICON WITH COUNT
// =========================================
function updateCartIcon() {
    const cartIcon = document.getElementById('cart-icon');
    if (cartIcon) {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        cartIcon.innerHTML = totalItems > 0 ? 
            `🛒 <span class="cart-count">${totalItems}</span>` : 
            '🛒';
    }
}

// =========================================
// NEW: SHOW QUANTITY MODAL WITH ENHANCED CONTROLS
// =========================================
function showQuantityModal(productName, productPrice) {
    selectedProduct = {
        name: productName,
        price: parseFloat(productPrice)
    };
    selectedQty = 1;
    
    const qtyNumberEl = document.getElementById('qty-number');
    const qtyProductNameEl = document.getElementById('qty-product-name');
    const qtyModal = document.getElementById('qty-modal');
    
    if (qtyNumberEl) qtyNumberEl.textContent = selectedQty;
    if (qtyProductNameEl) qtyProductNameEl.textContent = selectedProduct.name;
    if (qtyModal) {
        qtyModal.style.display = 'block';
        qtyModal.style.opacity = '0';
        
        // Animate modal appearance
        setTimeout(() => {
            qtyModal.style.opacity = '1';
            qtyModal.style.transition = 'opacity 0.3s ease';
        }, 10);
    }
    
    console.log('Quantity modal shown for:', selectedProduct);
}

// =========================================
// NEW: HIDE QUANTITY MODAL
// =========================================
function hideQuantityModal() {
    const qtyModal = document.getElementById('qty-modal');
    if (qtyModal) {
        qtyModal.style.opacity = '0';
        setTimeout(() => {
            qtyModal.style.display = 'none';
        }, 300);
    }
    selectedProduct = null;
}

// =========================================
// NEW: ADD TO CART WITH QUANTITY
// =========================================
function addToCartWithQuantity() {
    if (!selectedProduct) return;
    
    const existingItemIndex = cart.findIndex(item => item.name === selectedProduct.name);
    
    if (existingItemIndex !== -1) {
        // Update existing item quantity
        cart[existingItemIndex].qty += selectedQty;
    } else {
        // Add new item
        cart.push({ 
            ...selectedProduct, 
            qty: selectedQty 
        });
    }
    
    renderCart();
    hideQuantityModal();
    
    // Show success notification
    showCartNotification(`${selectedQty} x ${selectedProduct.name} added to cart!`);
    
    // Auto-show cart if it's the first item
    if (cart.length === 1) {
        setTimeout(() => {
            const cartContainer = document.getElementById('cart-container');
            if (cartContainer) cartContainer.style.display = 'block';
        }, 500);
    }
}

// =========================================
// NEW: CART NOTIFICATION SYSTEM
// =========================================
function showCartNotification(message) {
    // Remove existing notification
    const existingNotification = document.querySelector('.cart-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #25D366;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 1000;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// =========================================
// ENHANCED INITIALIZE APPLICATION
// =========================================
function initializeApp() {
    console.log('🛒 Enhanced Cart System Initializing...');
    
    // Add CSS for enhanced features
    addEnhancedStyles();
    
    // Initial render
    renderCart();

    // Get elements
    const cartIcon = document.getElementById('cart-icon');
    const cartContainer = document.getElementById('cart-container');
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const checkoutBtn = document.getElementById('checkout-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const qtyModal = document.getElementById('qty-modal');
    const qtyNumberEl = document.getElementById('qty-number');
    const searchInput = document.getElementById('search');
    const searchBtn = document.getElementById('search-btn');

    // Check if essential elements exist
    if (!cartIcon || !cartContainer) {
        console.error('Essential cart elements not found!');
        return;
    }

    // =========================================
    // ENHANCED CART EVENT LISTENERS
    // =========================================
    cartIcon.addEventListener('click', () => {
        console.log('Cart icon clicked');
        cartContainer.style.display = 'block';
        cartContainer.style.opacity = '0';
        
        setTimeout(() => {
            cartContainer.style.opacity = '1';
            cartContainer.style.transition = 'opacity 0.3s ease';
        }, 10);
    });

    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', () => {
            cartContainer.style.opacity = '0';
            setTimeout(() => {
                cartContainer.style.display = 'none';
            }, 300);
        });
    }

    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear your cart?')) {
                cart = [];
                renderCart();
                showCartNotification('Cart cleared!');
                
                cartContainer.style.opacity = '0';
                setTimeout(() => {
                    cartContainer.style.display = 'none';
                }, 300);
            }
        });
    }

    // =========================================
    // ENHANCED CHECKOUT BUTTON
    // =========================================
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Your cart is empty!');
            } else {
                // Calculate total price from cart
                const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

                // Save cart data and total amount to localStorage for payment page
                localStorage.setItem('paymentAmount', totalPrice);
                localStorage.setItem('cartItems', JSON.stringify(cart));
                
                // Show loading state
                checkoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                checkoutBtn.disabled = true;
                
                // Redirect to the payment page after a brief delay
                setTimeout(() => {
                    window.location.href = 'payment.html';
                }, 1000);
            }
        });
    }

    // =========================================
    // ENHANCED ADD TO CART FUNCTIONALITY
    // =========================================
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-cart-btn')) {
            console.log('Add to cart button clicked');
            const card = e.target.closest('.product-card');
            if (!card) return;
            
            const productName = card.dataset.name;
            const productPrice = card.dataset.price;
            
            showQuantityModal(productName, productPrice);
        }
    });

    // =========================================
    // ENHANCED QUANTITY CONTROLS
    // =========================================
    const plusBtn = document.getElementById('plus');
    const minusBtn = document.getElementById('minus');
    const qtyDoneBtn = document.getElementById('qty-done');
    const qtyCancelBtn = document.getElementById('qty-cancel');

    if (plusBtn) {
        plusBtn.addEventListener('click', () => {
            selectedQty++;
            if (qtyNumberEl) qtyNumberEl.textContent = selectedQty;
        });
    }

    if (minusBtn) {
        minusBtn.addEventListener('click', () => {
            if (selectedQty > 1) selectedQty--;
            if (qtyNumberEl) qtyNumberEl.textContent = selectedQty;
        });
    }

    if (qtyDoneBtn) {
        qtyDoneBtn.addEventListener('click', addToCartWithQuantity);
    }

    if (qtyCancelBtn) {
        qtyCancelBtn.addEventListener('click', hideQuantityModal);
    }

    // Keyboard support for quantity modal
    document.addEventListener('keydown', (e) => {
        if (qtyModal && qtyModal.style.display === 'block') {
            if (e.key === 'Escape') {
                hideQuantityModal();
            } else if (e.key === 'ArrowUp' || e.key === '+') {
                selectedQty++;
                if (qtyNumberEl) qtyNumberEl.textContent = selectedQty;
                e.preventDefault();
            } else if (e.key === 'ArrowDown' || e.key === '-') {
                if (selectedQty > 1) selectedQty--;
                if (qtyNumberEl) qtyNumberEl.textContent = selectedQty;
                e.preventDefault();
            } else if (e.key === 'Enter') {
                addToCartWithQuantity();
                e.preventDefault();
            }
        }
    });

    // =========================================
    // EXISTING SEARCH & CATEGORY FUNCTIONALITY
    // =========================================
    // (Keep your existing search and category code here)
    function performSearch() {
        const query = searchInput.value.toLowerCase().trim();
        const productCards = document.querySelectorAll('.product-card');
        
        console.log('Searching for:', query);
        
        productCards.forEach(card => {
            const name = card.dataset.name.toLowerCase();
            const desc = card.querySelector('p').textContent.toLowerCase();
            const parentSection = card.closest('.product-section');
            
            if (parentSection.style.display !== 'none') {
                if (name.includes(query) || desc.includes(query)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            }
        });
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    // Category filtering
    const categoryLinks = document.querySelectorAll('.category-nav a');
    const productSections = document.querySelectorAll('.product-section');

    categoryLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            categoryLinks.forEach(nav => nav.classList.remove('active'));
            link.classList.add('active');
            
            const category = link.dataset.category;
            
            productSections.forEach(section => {
                if (category === 'all' || section.classList.contains(category)) {
                    section.style.display = 'block';
                } else {
                    section.style.display = 'none';
                }
            });

            if (searchInput) searchInput.value = '';
            const allProductCards = document.querySelectorAll('.product-card');
            allProductCards.forEach(card => {
                card.style.display = 'block';
            });
        });
    });

    console.log('🎯 Enhanced Cart System Initialized Successfully');
}

// =========================================
// NEW: ADD ENHANCED STYLES
// =========================================
function addEnhancedStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* Enhanced Cart Styles */
        .cart-count {
            background: #ff4444;
            color: white;
            border-radius: 50%;
            padding: 2px 6px;
            font-size: 12px;
            position: absolute;
            top: -5px;
            right: -5px;
            min-width: 18px;
            text-align: center;
        }
        
        .cart-item {
            border-bottom: 1px solid #eee;
            padding: 10px 0;
            list-style: none;
        }
        
        .cart-item-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }
        
        .cart-item-controls {
            display: flex;
            align-items: center;
            gap: 5px;
        }
        
        .qty-btn {
            background: #007bff;
            color: white;
            border: none;
            width: 25px;
            height: 25px;
            border-radius: 3px;
            cursor: pointer;
            font-weight: bold;
        }
        
        .qty-btn:hover {
            background: #0056b3;
        }
        
        .remove-btn {
            background: #dc3545;
            color: white;
            border: none;
            width: 25px;
            height: 25px;
            border-radius: 3px;
            cursor: pointer;
            font-weight: bold;
        }
        
        .remove-btn:hover {
            background: #c82333;
        }
        
        .item-qty {
            margin: 0 10px;
            font-weight: bold;
            min-width: 20px;
            text-align: center;
        }
        
        .cart-item-price {
            font-weight: bold;
            color: #25D366;
        }
        
        /* Animation Keyframes */
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        /* Modal transitions */
        #cart-container, #qty-modal {
            transition: opacity 0.3s ease;
        }
        
        /* Responsive cart */
        @media (max-width: 768px) {
            .cart-item-info {
                flex-direction: column;
                align-items: flex-start;
            }
            
            .cart-item-controls {
                margin-top: 5px;
            }
        }
    `;
    document.head.appendChild(style);
}

// =========================================
// GLOBAL FUNCTIONS FOR HTML ONCLICK
// =========================================
function testCart() {
    // Add test items to cart
    const testCart = [
        { name: "Test Product 1", price: 100, qty: 2 },
        { name: "Test Product 2", price: 50, qty: 1 }
    ];
    cart = testCart;
    renderCart();
    
    // Show cart
    const cartContainer = document.getElementById('cart-container');
    if (cartContainer) {
        cartContainer.style.display = 'block';
    }
    
    showCartNotification('Test items added to cart!');
}

// Initialize the app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', initializeApp);

// Modify the add to cart functionality
function setupAddToCartButtons() {
    document.querySelectorAll('.add-cart-btn').forEach(button => {
        button.addEventListener('click', function() {
            if (!isAuthenticated()) {
                showLoginModal();
                alert('Please sign in to add items to your cart.');
                return;
            }
            
            // Proceed with adding to cart
            const productCard = this.closest('.product-card');
            const productName = productCard.dataset.name;
            const productPrice = parseFloat(productCard.dataset.price);
            
            showQuantityModal(productName, productPrice);
        });
    });
}

// Update the checkout function
function proceedToCheckout() {
    if (!isAuthenticated()) {
        showLoginModal();
        alert('Please sign in to proceed with checkout.');
        return;
    }
    
    // Save cart data with user info
    const checkoutData = {
        user: getCurrentUser(),
        cart: getCart(),
        total: getTotalPrice(),
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('checkoutData', JSON.stringify(checkoutData));
    window.location.href = 'payment.html';
}