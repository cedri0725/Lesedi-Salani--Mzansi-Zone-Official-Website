// Simple Load More Fix - Corrected Version
document.addEventListener('DOMContentLoaded', function() {
    console.log('Load More Fix loaded');
    
    const loadMoreBtn = document.getElementById('load-more');
    if (!loadMoreBtn) {
        console.log('Load More button not found');
        return;
    }

    // Remove any existing onclick handlers and event listeners
    loadMoreBtn.setAttribute('onclick', '');
    
    // Remove any existing event listeners by cloning the button
    const newLoadMoreBtn = loadMoreBtn.cloneNode(true);
    loadMoreBtn.parentNode.replaceChild(newLoadMoreBtn, loadMoreBtn);
    
    // Add fresh event listener
    newLoadMoreBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('Load More clicked - processing');
        loadMoreProducts();
    });

    function loadMoreProducts() {
        console.log('Loading more products...');
        
        // Get all product cards that are currently hidden
        const allProductCards = document.querySelectorAll('.product-card');
        let productsLoaded = 0;
        
        allProductCards.forEach(product => {
            // Only process products that are currently hidden
            if (product.style.display === 'none' && productsLoaded < 12) {
                product.style.display = 'block';
                productsLoaded++;
                console.log('Showing product:', product.querySelector('h4')?.textContent);
            }
        });
        
        // Update visible sections
        updateCategorySections();
        
        // Hide button if no more products to load
        const remainingProducts = document.querySelectorAll('.product-card[style="display: none;"]').length;
        console.log(`Loaded ${productsLoaded} products, ${remainingProducts} remaining`);
        
        if (remainingProducts === 0) {
            newLoadMoreBtn.style.display = 'none';
            console.log('All products loaded, hiding Load More button');
        }
        
        // Smooth scroll to newly loaded products
        if (productsLoaded > 0) {
            setTimeout(() => {
                const lastVisibleProduct = Array.from(document.querySelectorAll('.product-card'))
                    .filter(card => card.style.display !== 'none')
                    .pop();
                if (lastVisibleProduct) {
                    lastVisibleProduct.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'nearest' 
                    });
                }
            }, 300);
        }
    }

    function updateCategorySections() {
        const sections = document.querySelectorAll('.product-section');
        sections.forEach(section => {
            const visibleProducts = Array.from(section.querySelectorAll('.product-card'))
                .filter(card => card.style.display !== 'none');
            
            if (visibleProducts.length > 0) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
    }

    // Initialize - hide products beyond initial load
    function initializeProductVisibility() {
        const allProductCards = document.querySelectorAll('.product-card');
        let visibleCount = 0;
        
        allProductCards.forEach((product, index) => {
            if (index < 12) {
                product.style.display = 'block';
                visibleCount++;
            } else {
                product.style.display = 'none';
            }
        });
        
        // Show/hide load more button based on remaining products
        const remainingProducts = allProductCards.length - visibleCount;
        if (remainingProducts > 0) {
            newLoadMoreBtn.style.display = 'block';
        } else {
            newLoadMoreBtn.style.display = 'none';
        }
        
        updateCategorySections();
        console.log(`Initialized: ${visibleCount} products visible, ${remainingProducts} hidden`);
    }

    // Run initialization
    initializeProductVisibility();
});