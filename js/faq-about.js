/**
 * Mzansi Zone - About Us FAQ Functionality
 * Enhanced FAQ system with smooth animations and reliable functionality
 */

class AboutUsFAQ {
    constructor() {
        this.accordions = [];
        this.init();
    }

    init() {
        console.log('Mzansi Zone FAQ System Initializing...');
        
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupFAQ());
        } else {
            this.setupFAQ();
        }
    }

    setupFAQ() {
        this.findAccordions();
        this.bindEvents();
        this.applyInitialStyles();
        console.log(`FAQ System Ready - ${this.accordions.length} accordions found`);
    }

    findAccordions() {
        // Find all accordion sections in About Us page
        const accordionElements = document.querySelectorAll('.accordion');
        
        accordionElements.forEach((accordion, index) => {
            const header = accordion.querySelector('.accordion-header');
            const content = accordion.querySelector('.accordion-content');
            const icon = header?.querySelector('i');
            
            if (header && content) {
                this.accordions.push({
                    element: accordion,
                    header: header,
                    content: content,
                    icon: icon,
                    isOpen: false,
                    id: `faq-${index}`
                });
            }
        });
    }

    bindEvents() {
        // Bind click events to all accordion headers
        this.accordions.forEach(accordion => {
            accordion.header.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.toggleAccordion(accordion);
            });

            // Add keyboard support
            accordion.header.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleAccordion(accordion);
                }
            });

            // Make header focusable for accessibility
            accordion.header.setAttribute('tabindex', '0');
            accordion.header.setAttribute('role', 'button');
            accordion.header.setAttribute('aria-expanded', 'false');
            accordion.content.setAttribute('aria-hidden', 'true');
        });
    }

    applyInitialStyles() {
        // Ensure all accordions start closed
        this.accordions.forEach(accordion => {
            this.closeAccordion(accordion, false); // No animation on initial load
        });
    }

    toggleAccordion(accordion) {
        if (accordion.isOpen) {
            this.closeAccordion(accordion);
        } else {
            this.openAccordion(accordion);
        }
    }

    openAccordion(accordion) {
        // Close all other accordions first (optional - remove if you want multiple open)
        this.closeAllAccordions();
        
        accordion.isOpen = true;
        accordion.element.classList.add('active');
        
        // Update ARIA attributes
        accordion.header.setAttribute('aria-expanded', 'true');
        accordion.content.setAttribute('aria-hidden', 'false');
        
        // Animate icon
        if (accordion.icon) {
            this.rotateIcon(accordion.icon, 180);
        }
        
        // Animate content
        this.slideDown(accordion.content);
        
        console.log(`Opened: ${accordion.header.textContent.trim()}`);
    }

    closeAccordion(accordion, animate = true) {
        accordion.isOpen = false;
        accordion.element.classList.remove('active');
        
        // Update ARIA attributes
        accordion.header.setAttribute('aria-expanded', 'false');
        accordion.content.setAttribute('aria-hidden', 'true');
        
        // Animate icon
        if (accordion.icon) {
            this.rotateIcon(accordion.icon, 0);
        }
        
        // Animate content
        if (animate) {
            this.slideUp(accordion.content);
        } else {
            accordion.content.style.maxHeight = '0';
            accordion.content.style.opacity = '0';
        }
    }

    closeAllAccordions() {
        this.accordions.forEach(accordion => {
            if (accordion.isOpen) {
                this.closeAccordion(accordion);
            }
        });
    }

    rotateIcon(icon, degrees) {
        icon.style.transform = `rotate(${degrees}deg)`;
        icon.style.transition = 'transform 0.3s ease';
    }

    slideDown(element) {
        // Get the natural height of the content
        element.style.maxHeight = '0';
        element.style.opacity = '0';
        element.style.overflow = 'hidden';
        element.style.transition = 'max-height 0.4s ease, opacity 0.3s ease, padding 0.3s ease';
        
        // Force reflow
        element.offsetHeight;
        
        // Set to natural height
        const naturalHeight = element.scrollHeight + 'px';
        element.style.maxHeight = naturalHeight;
        element.style.opacity = '1';
        
        // Reset max-height after transition to allow content changes
        setTimeout(() => {
            if (element.style.maxHeight === naturalHeight) {
                element.style.maxHeight = 'none';
            }
        }, 400);
    }

    slideUp(element) {
        element.style.maxHeight = element.scrollHeight + 'px';
        element.style.opacity = '1';
        element.style.overflow = 'hidden';
        element.style.transition = 'max-height 0.4s ease, opacity 0.3s ease, padding 0.3s ease';
        
        // Force reflow
        element.offsetHeight;
        
        // Collapse
        element.style.maxHeight = '0';
        element.style.opacity = '0';
        
        // Reset after transition
        setTimeout(() => {
            element.style.overflow = '';
            element.style.transition = '';
        }, 400);
    }

    // Public methods for external control
    openById(id) {
        const accordion = this.accordions.find(acc => acc.id === id);
        if (accordion && !accordion.isOpen) {
            this.openAccordion(accordion);
        }
    }

    closeById(id) {
        const accordion = this.accordions.find(acc => acc.id === id);
        if (accordion && accordion.isOpen) {
            this.closeAccordion(accordion);
        }
    }

    // Open first accordion by default (optional)
    openFirst() {
        if (this.accordions.length > 0) {
            setTimeout(() => {
                this.openAccordion(this.accordions[0]);
            }, 1000);
        }
    }

    // Destroy and cleanup
    destroy() {
        this.accordions.forEach(accordion => {
            accordion.header.removeEventListener('click', this.toggleAccordion);
            accordion.header.removeEventListener('keydown', this.handleKeydown);
        });
        this.accordions = [];
    }
}

// Enhanced CSS to ensure proper styling
const faqStyles = `
/* FAQ System Enhanced Styles */
.accordion {
    border: 1px solid #e9ecef;
    border-radius: 12px;
    margin-bottom: 1rem;
    overflow: hidden;
    background: white;
    transition: all 0.3s ease;
}

.accordion:hover {
    border-color: #25D366;
    box-shadow: 0 4px 15px rgba(37, 211, 102, 0.1);
}

.accordion-header {
    padding: 1.25rem 1.5rem;
    background: linear-gradient(135deg, #f8f9fa, #ffffff);
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    transition: all 0.3s ease;
    color: #2c3e50;
    border-bottom: 1px solid transparent;
    user-select: none;
}

.accordion-header:hover {
    background: linear-gradient(135deg, #25D366, #3dfd02);
    color: white;
}

.accordion.active .accordion-header {
    background: linear-gradient(135deg, #25D366, #3dfd02);
    color: white;
    border-bottom-color: #e9ecef;
}

.accordion-header i {
    transition: transform 0.3s ease;
    font-size: 1.1rem;
}

.accordion.active .accordion-header i {
    transform: rotate(180deg);
}

.accordion-content {
    max-height: 0;
    overflow: hidden;
    opacity: 0;
    transition: max-height 0.4s ease, opacity 0.3s ease, padding 0.3s ease;
    background: white;
}

.accordion.active .accordion-content {
    max-height: 1000px;
    opacity: 1;
    padding: 1.5rem;
}

.accordion-content p {
    margin-bottom: 1rem;
    line-height: 1.6;
    color: #555;
}

.accordion-content ul, .accordion-content ol {
    margin: 1rem 0;
    padding-left: 1.5rem;
}

.accordion-content li {
    margin-bottom: 0.5rem;
    line-height: 1.5;
}

/* Focus styles for accessibility */
.accordion-header:focus {
    outline: 2px solid #25D366;
    outline-offset: 2px;
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
    .accordion-header,
    .accordion-content,
    .accordion-header i {
        transition: none;
    }
}
`;

// Initialize the FAQ system when script loads
document.addEventListener('DOMContentLoaded', function() {
    // Add the enhanced styles
    const styleSheet = document.createElement('style');
    styleSheet.textContent = faqStyles;
    document.head.appendChild(styleSheet);
    
    // Initialize the FAQ system
    window.mzansiFAQ = new AboutUsFAQ();
    
    // Optional: Open first FAQ item after a delay
    setTimeout(() => {
        if (window.mzansiFAQ && window.mzansiFAQ.accordions.length > 0) {
            // Uncomment the line below if you want the first FAQ to open automatically
            // window.mzansiFAQ.openAccordion(window.mzansiFAQ.accordions[0]);
        }
    }, 1500);
});

// Export for module usage (if using ES6 modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AboutUsFAQ;
}