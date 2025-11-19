// Products Page Fixes - Only for non-working functionality
class ProductsPageFixes {
    constructor() {
        this.currentProducts = [];
        this.filteredProducts = [];
        this.visibleCount = 12;
        this.currentCategory = 'all';
        this.currentSort = 'name';
        this.maxPrice = 1000;
        this.searchTerm = '';
        
        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        this.loadAllProducts();
        this.setupEventListeners();
        this.setupFAQ();
        this.setupAdvancedFilters();
    }

    loadAllProducts() {
        // Extract all products from the page
        this.currentProducts = [];
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            const product = {
                element: card,
                name: card.getAttribute('data-name'),
                price: parseInt(card.getAttribute('data-price')),
                category: this.getProductCategory(card),
                section: card.closest('.product-section'),
                description: card.querySelector('p')?.textContent || ''
            };
            this.currentProducts.push(product);
        });

        this.filteredProducts = [...this.currentProducts];
        this.applyFilters();
    }

    getProductCategory(card) {
        const section = card.closest('.product-section');
        if (!section) return 'other';
        
        const sectionId = section.id;
        return sectionId || 'other';
    }

    setupEventListeners() {
        // Advanced filter event listeners
        this.setupSortFilter();
        this.setupCategoryFilter();
        this.setupPriceFilter();
        this.setupSearch();
        this.setupLoadMore();
    }

    setupSortFilter() {
        const sortSelect = document.getElementById('sort-products');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.applyFilters();
            });
        }
    }

    setupCategoryFilter() {
        const categorySelect = document.getElementById('filter-category');
        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                this.handleCategoryFilter(e.target.value);
            });
        }
    }

    setupPriceFilter() {
        const priceRange = document.getElementById('price-range');
        const priceValue = document.getElementById('price-value');
        
        if (priceRange && priceValue) {
            priceRange.addEventListener('input', (e) => {
                this.maxPrice = parseInt(e.target.value);
                priceValue.textContent = `R${this.maxPrice}`;
                this.applyFilters();
            });
        }
    }

    setupSearch() {
        const searchBtn = document.getElementById('search-btn');
        const searchInput = document.getElementById('search');
        
        if (searchBtn && searchInput) {
            searchBtn.addEventListener('click', () => {
                this.handleSearch();
            });

            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSearch();
                }
            });
        }
    }

    setupLoadMore() {
        const loadMoreBtn = document.getElementById('load-more');
        if (loadMoreBtn) {
            // Remove existing onclick handler
            loadMoreBtn.setAttribute('onclick', '');
            loadMoreBtn.addEventListener('click', () => {
                this.loadMoreProducts();
            });
        }
    }

    handleCategoryFilter(category) {
        this.currentCategory = category;
        
        // Update active state in category nav
        document.querySelectorAll('.category-nav a').forEach(link => {
            link.classList.remove('active');
        });
        
        const navLink = document.querySelector(`.category-nav a[data-category="${category}"]`);
        if (navLink) {
            navLink.classList.add('active');
        }
        
        this.applyFilters();
    }

    handleSearch() {
        const searchInput = document.getElementById('search');
        if (searchInput) {
            this.searchTerm = searchInput.value.toLowerCase().trim();
            this.applyFilters();
        }
    }

    applyFilters() {
        this.filteredProducts = this.currentProducts.filter(product => {
            // Category filter
            if (this.currentCategory !== 'all' && product.category !== this.currentCategory) {
                return false;
            }
            
            // Price filter
            if (product.price > this.maxPrice) {
                return false;
            }
            
            // Search filter
            if (this.searchTerm && 
                !product.name.toLowerCase().includes(this.searchTerm) &&
                !product.description.toLowerCase().includes(this.searchTerm)) {
                return false;
            }
            
            return true;
        });

        // Sort products
        this.sortProducts();
        
        // Update display
        this.updateProductDisplay();
    }

    sortProducts() {
        switch (this.currentSort) {
            case 'name':
                this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'price-low':
                this.filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                this.filteredProducts.sort((a, b) => b.price - a.price);
                break;
        }
    }

    updateProductDisplay() {
        // Hide all products first
        this.currentProducts.forEach(product => {
            product.element.style.display = 'none';
        });

        // Show filtered products up to visible count
        let count = 0;
        this.filteredProducts.forEach((product, index) => {
            if (index < this.visibleCount) {
                product.element.style.display = 'block';
                count++;
            }
        });

        // Show/hide load more button
        this.updateLoadMoreButton();
        
        // Update category sections visibility
        this.updateCategorySections();
    }

    updateLoadMoreButton() {
        const loadMoreBtn = document.getElementById('load-more');
        if (loadMoreBtn) {
            if (this.filteredProducts.length > this.visibleCount) {
                loadMoreBtn.style.display = 'block';
            } else {
                loadMoreBtn.style.display = 'none';
            }
        }
    }

    updateCategorySections() {
        const sections = document.querySelectorAll('.product-section');
        sections.forEach(section => {
            const hasVisibleProducts = Array.from(section.querySelectorAll('.product-card'))
                .some(card => card.style.display !== 'none');
            
            // Only hide sections if they have no visible products
            section.style.display = hasVisibleProducts ? 'block' : 'none';
        });
    }

    loadMoreProducts() {
        this.visibleCount += 12;
        this.updateProductDisplay();
        
        // Smooth scroll to bottom of new products
        setTimeout(() => {
            const lastProduct = this.filteredProducts[Math.min(this.visibleCount, this.filteredProducts.length) - 1];
            if (lastProduct && lastProduct.element) {
                lastProduct.element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }, 100);
    }

   setupFAQ() {
    console.log('Setting up FAQ functionality...');
    
    document.querySelectorAll('.accordion-header').forEach(header => {
        // Remove any existing event listeners by cloning
        const newHeader = header.cloneNode(true);
        header.parentNode.replaceChild(newHeader, header);
        
        newHeader.addEventListener('click', (e) => {
            e.stopPropagation();
            console.log('FAQ header clicked');
            
            const accordion = newHeader.parentElement;
            const content = accordion.querySelector('.accordion-content');
            const icon = newHeader.querySelector('i');
            
            console.log('Accordion found:', accordion);
            console.log('Content found:', content);
            
            // Toggle current accordion
            const isActive = accordion.classList.contains('active');
            
            // Close all accordions first
            document.querySelectorAll('.accordion').forEach(otherAccordion => {
                if (otherAccordion !== accordion) {
                    otherAccordion.classList.remove('active');
                    const otherContent = otherAccordion.querySelector('.accordion-content');
                    const otherIcon = otherAccordion.querySelector('i');
                    if (otherContent) {
                        otherContent.style.maxHeight = '0';
                        otherContent.style.padding = '0 1.5rem';
                    }
                    if (otherIcon) {
                        otherIcon.classList.remove('fa-chevron-up');
                        otherIcon.classList.add('fa-chevron-down');
                    }
                }
            });
            
            // Toggle current accordion
            if (!isActive) {
                accordion.classList.add('active');
                if (content) {
                    content.style.maxHeight = content.scrollHeight + 'px';
                    content.style.padding = '1.5rem';
                }
                if (icon) {
                    icon.classList.remove('fa-chevron-down');
                    icon.classList.add('fa-chevron-up');
                }
            } else {
                accordion.classList.remove('active');
                if (content) {
                    content.style.maxHeight = '0';
                    content.style.padding = '0 1.5rem';
                }
                if (icon) {
                    icon.classList.remove('fa-chevron-up');
                    icon.classList.add('fa-chevron-down');
                }
            }
        });
    });
    
    console.log('FAQ setup complete');
   }
}