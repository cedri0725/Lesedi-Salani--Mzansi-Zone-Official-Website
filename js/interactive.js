// =========================================
// INTERACTIVE ELEMENTS - ACCORDIONS & TABS
// =========================================

$(document).ready(function() {
    console.log('Interactive.js loaded successfully');

    // Initialize all interactive components safely
    initializeAllComponents();
});

// =========================================
// SAFE INITIALIZATION
// =========================================
function initializeAllComponents() {
    try {
        // Only initialize components that exist on the page
        if (document.querySelector('.tab-header')) {
            console.log('Initializing tabs...');
            initializeTabs();
        }
        
        if (document.querySelector('.accordion-header')) {
            console.log('Initializing accordions...');
            initializeAccordions();
        }
        
        if (document.querySelector('.enquiry-form')) {
            console.log('Initializing form enhancements...');
            initializeFormEnhancements();
        }
        
        if (document.querySelector('.animate-in')) {
            console.log('Initializing animations...');
            initializeAnimations();
        }
        
        // Don't initialize product filtering here - it conflicts with cart
        // The products-fix.js will handle product filtering
        
        console.log('All components initialized successfully');
    } catch (error) {
        console.error('Error initializing components:', error);
    }
}

// =========================================
// TAB FUNCTIONALITY
// =========================================
function initializeTabs() {
    $('.tab-header').click(function() {
        const tabId = $(this).data('tab');
        console.log('Tab clicked:', tabId);
        
        // Update active tab
        $('.tab-header').removeClass('active');
        $(this).addClass('active');
        
        // Show corresponding content
        $('.tab-content').removeClass('active');
        $(`#${tabId}`).addClass('active');
    });
}

// =========================================
// FAQ ACCORDION FUNCTIONALITY - FIXED
// =========================================
function initializeAccordions() {
    console.log('Initializing accordions...');
    
    // FAQ Accordion functionality
    $('.accordion-header').click(function() {
        console.log('Accordion clicked');
        
        const $this = $(this);
        const $accordion = $this.closest('.accordion');
        const $content = $this.next('.accordion-content');
        const $icon = $this.find('i');
        
        // Check if current accordion is active
        const isActive = $accordion.hasClass('active');
        
        // Close all other accordions
        $('.accordion').not($accordion).removeClass('active');
        $('.accordion').not($accordion).find('.accordion-content').css('max-height', '0');
        $('.accordion').not($accordion).find('i').removeClass('fa-chevron-up').addClass('fa-chevron-down');
        
        // Toggle current accordion
        if (!isActive) {
            $accordion.addClass('active');
            $content.css('max-height', $content[0].scrollHeight + 'px');
            $icon.removeClass('fa-chevron-down').addClass('fa-chevron-up');
        } else {
            $accordion.removeClass('active');
            $content.css('max-height', '0');
            $icon.removeClass('fa-chevron-up').addClass('fa-chevron-down');
        }
    });

    // Initialize all accordions as closed
    $('.accordion-content').css('max-height', '0');
    console.log('Accordions initialized - all closed by default');
}

// =========================================
// FORM ENHANCEMENTS
// =========================================
function initializeFormEnhancements() {
    // Character counter for message
    $('#message').on('input', function() {
        const count = $(this).val().length;
        if ($('#char-counter').length) {
            $('#char-counter').text(count);
        }
        
        if (count > 1000) {
            $(this).addClass('error');
        } else {
            $(this).removeClass('error');
        }
    });

    // Urgency button selection
    $('.urgency-btn').click(function() {
        $('.urgency-btn').removeClass('active');
        $(this).addClass('active');
    });

    // File upload preview
    $('#attachment').on('change', function(e) {
        const files = e.target.files;
        const preview = $('#file-preview');
        if (preview.length) {
            preview.empty();
            
            if (files.length > 0) {
                for (let file of files) {
                    preview.append(`
                        <div class="file-item">
                            <i class="fas fa-file"></i>
                            <span>${file.name}</span>
                            <small>(${(file.size / 1024).toFixed(1)} KB)</small>
                        </div>
                    `);
                }
            }
        }
    });

    // Form submission with validation
    $('.enquiry-form').on('submit', function(e) {
        e.preventDefault();
        
        // Basic validation
        const message = $('#message').val();
        if (message.length > 1000) {
            alert('Message must be less than 1000 characters.');
            return;
        }

        // Show confirmation modal
        if ($('#confirmation-modal').length) {
            $('#confirmation-modal').fadeIn();
        }
    });

    // Modal close functionality
    $('.modal-close, .btn-confirm').click(function() {
        if ($('#confirmation-modal').length) {
            $('#confirmation-modal').fadeOut();
        }
        $('.enquiry-form')[0].reset();
        if ($('#char-counter').length) {
            $('#char-counter').text('0');
        }
        if ($('#file-preview').length) {
            $('#file-preview').empty();
        }
        $('.urgency-btn').removeClass('active');
        $('.urgency-btn[data-urgency="high"]').addClass('active');
    });

    // Close modal when clicking outside
    $(window).click(function(e) {
        if ($(e.target).is('#confirmation-modal')) {
            $('#confirmation-modal').fadeOut();
        }
    });
}

// =========================================
// ANIMATIONS AND TRANSITIONS
// =========================================
function initializeAnimations() {
    // Intersection Observer for scroll animations
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Observe elements for animation
        const animateElements = document.querySelectorAll('.animate-in');
        animateElements.forEach(el => {
            el.classList.remove('animate-in');
            observer.observe(el);
        });
    }

    // Smooth scrolling for anchor links
    $('a[href^="#"]').on('click', function(e) {
        e.preventDefault();
        const target = $(this.getAttribute('href'));
        if (target.length) {
            $('html, body').animate({
                scrollTop: target.offset().top - 80
            }, 1000);
        }
    });
}

// =========================================
// ERROR HANDLING
// =========================================
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
});

// Global error handler for uncaught errors
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled Promise Rejection:', e.reason);
});