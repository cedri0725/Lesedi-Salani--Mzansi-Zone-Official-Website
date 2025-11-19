// Enquiry Page FAQ Fix
class EnquiryFAQFix {
    constructor() {
        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupFAQ());
        } else {
            this.setupFAQ();
        }
    }

    setupFAQ() {
        console.log('Setting up enquiry page FAQ...');
        
        const accordionHeaders = document.querySelectorAll('#faq .accordion-header');
        
        if (accordionHeaders.length === 0) {
            console.log('No FAQ accordions found on enquiry page');
            return;
        }

        accordionHeaders.forEach(header => {
            // Remove any existing event listeners by cloning
            const newHeader = header.cloneNode(true);
            header.parentNode.replaceChild(newHeader, header);
            
            newHeader.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('FAQ header clicked in enquiry page');
                
                this.handleAccordionClick(newHeader);
            });
        });

        // Initialize all accordions as closed
        document.querySelectorAll('#faq .accordion-content').forEach(content => {
            content.style.maxHeight = '0';
        });

        console.log('Enquiry page FAQ initialized');
    }

    handleAccordionClick(header) {
        const accordion = header.parentElement;
        const content = header.nextElementSibling;
        const icon = header.querySelector('i');
        
        // Check if current accordion is active
        const isActive = accordion.classList.contains('active');
        
        // Close all other accordions in FAQ section
        document.querySelectorAll('#faq .accordion').forEach(otherAccordion => {
            if (otherAccordion !== accordion) {
                otherAccordion.classList.remove('active');
                const otherContent = otherAccordion.querySelector('.accordion-content');
                const otherIcon = otherAccordion.querySelector('i');
                if (otherContent) {
                    otherContent.style.maxHeight = '0';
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
            }
            if (icon) {
                icon.classList.remove('fa-chevron-down');
                icon.classList.add('fa-chevron-up');
            }
        } else {
            accordion.classList.remove('active');
            if (content) {
                content.style.maxHeight = '0';
            }
            if (icon) {
                icon.classList.remove('fa-chevron-up');
                icon.classList.add('fa-chevron-down');
            }
        }
    }
}

// Initialize the FAQ fix
new EnquiryFAQFix();