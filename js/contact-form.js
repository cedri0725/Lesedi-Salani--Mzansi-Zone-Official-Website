// Contact Form Validation and Email Functionality
class ContactFormHandler {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabNavigation();
        this.initializeAnimations();
    }

    setupEventListeners() {
        // Form submission
        $('.contact-form').on('submit', this.handleFormSubmission.bind(this));
        
        // Real-time validation
        $('.contact-form input, .contact-form textarea').on('blur', this.validateField.bind(this));
        
        // Modal handlers
        $(document).on('click', '.modal-close, .btn-confirm', this.closeModal.bind(this));
        $(window).on('click', this.handleOutsideClick.bind(this));
    }

    setupTabNavigation() {
        $('.tab-header').on('click', (e) => {
            const targetTab = $(e.target).data('tab');
            this.switchTab(targetTab);
        });
    }

    initializeAnimations() {
        // Initialize intersection observer for scroll animations
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in');
                    }
                });
            }, { threshold: 0.1 });

            document.querySelectorAll('.animate-in').forEach(el => {
                observer.observe(el);
            });
        }
    }

    switchTab(tabName) {
        // Update tab headers
        $('.tab-header').removeClass('active');
        $(`.tab-header[data-tab="${tabName}"]`).addClass('active');
        
        // Update tab content
        $('.tab-content').removeClass('active');
        $(`#${tabName}`).addClass('active');
    }

    async handleFormSubmission(e) {
        e.preventDefault();
        
        // Validate form
        if (!this.validateForm()) {
            this.showGeneralError('Please fix the errors in the form before submitting.');
            return;
        }
        
        // Get form data
        const formData = this.getFormData();
        
        // Show loading state
        this.setLoadingState(true);
        
        try {
            // Send email
            await this.sendContactEmail(formData);
            
            // Show success
            this.showSuccessModal();
            
        } catch (error) {
            console.error('Form submission error:', error);
            this.showGeneralError('Sorry, there was an error sending your message. Please try again.');
        } finally {
            this.setLoadingState(false);
        }
    }

    validateForm() {
        let isValid = true;
        
        // Validate each field
        const fields = [
            { selector: '.contact-form input[type="text"]', type: 'name' },
            { selector: '.contact-form input[type="email"]', type: 'email' },
            { selector: '.contact-form textarea', type: 'message' }
        ];
        
        fields.forEach(field => {
            const element = $(field.selector);
            const value = element.val().trim();
            
            if (!this.validateFieldValue(value, field.type)) {
                this.showError(element, this.getErrorMessage(field.type));
                isValid = false;
            } else {
                this.hideError(element);
            }
        });
        
        return isValid;
    }

    validateField(e) {
        const field = $(e.target);
        const value = field.val().trim();
        const fieldType = this.getFieldType(field);
        
        this.hideError(field);
        
        if (!this.validateFieldValue(value, fieldType)) {
            this.showError(field, this.getErrorMessage(fieldType));
        }
    }

    validateFieldValue(value, fieldType) {
        switch (fieldType) {
            case 'name':
                return this.validateRequired(value) && this.validateMinLength(value, 2);
            case 'email':
                return this.validateRequired(value) && this.validateEmail(value);
            case 'message':
                return this.validateRequired(value) && this.validateMinLength(value, 10);
            default:
                return this.validateRequired(value);
        }
    }

    getFieldType(field) {
        if (field.attr('type') === 'email') return 'email';
        if (field.attr('type') === 'text') return 'name';
        if (field.is('textarea')) return 'message';
        return 'generic';
    }

    getFormData() {
        return {
            name: $('.contact-form input[type="text"]').val().trim(),
            email: $('.contact-form input[type="email"]').val().trim(),
            message: $('.contact-form textarea').val().trim(),
            timestamp: new Date().toISOString()
        };
    }

    async sendContactEmail(formData) {
        // In a real implementation, this would connect to your backend email service
        // For now, we'll simulate the email sending process
        
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate email composition
                const emailContent = this.composeEmail(formData);
                
                // Simulate random success/failure for demo
                if (Math.random() > 0.1) { // 90% success rate for demo
                    console.log('Email would be sent to: mzansishops@gmail.com');
                    console.log('Email content:', emailContent);
                    resolve({
                        success: true,
                        message: 'Email sent successfully',
                        recipient: 'mzansishops@gmail.com'
                    });
                } else {
                    reject(new Error('Email service temporarily unavailable'));
                }
            }, 2000);
        });
        
        // Production implementation would look like:
        /*
        return fetch('/api/send-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                to: 'mzansishops@gmail.com',
                subject: `New Contact Message from ${formData.name}`,
                message: formData.message,
                from: formData.email,
                replyTo: formData.email
            })
        }).then(response => response.json());
        */
    }

    composeEmail(formData) {
        return `
New Contact Form Submission - Mzansi Zone

From: ${formData.name}
Email: ${formData.email}
Time: ${new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })}

Message:
${formData.message}

---
This message was sent from the Mzansi Zone contact form.
        `.trim();
    }

    // Validation helper methods
    validateRequired(value) {
        return value && value.trim().length > 0;
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validateMinLength(value, minLength) {
        return value.length >= minLength;
    }

    validateMaxLength(value, maxLength) {
        return value.length <= maxLength;
    }

    getErrorMessage(fieldType) {
        const messages = {
            'name': 'Please enter your full name (minimum 2 characters)',
            'email': 'Please enter a valid email address',
            'message': 'Please enter a message (minimum 10 characters)'
        };
        return messages[fieldType] || 'This field is required';
    }

    // UI helper methods
    showError(field, message) {
        field.addClass('error');
        let errorElement = field.siblings('.error-message');
        
        if (errorElement.length === 0) {
            field.after(`<div class="error-message">${message}</div>`);
        } else {
            errorElement.text(message).show();
        }
    }

    hideError(field) {
        field.removeClass('error');
        field.siblings('.error-message').hide();
    }

    showGeneralError(message) {
        // Create toast notification
        this.showToast(message, 'error');
    }

    showToast(message, type = 'info') {
        const toast = $(`
            <div class="toast toast-${type}">
                <span>${message}</span>
                <button class="toast-close">&times;</button>
            </div>
        `);
        
        $('body').append(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.fadeOut(() => toast.remove());
        }, 5000);
        
        // Manual close
        toast.find('.toast-close').on('click', () => toast.fadeOut(() => toast.remove()));
    }

    setLoadingState(loading) {
        const submitBtn = $('.btn-submit');
        
        if (loading) {
            submitBtn.prop('disabled', true).addClass('loading').html('Sending...');
        } else {
            submitBtn.prop('disabled', false).removeClass('loading').html('<i class="fas fa-paper-plane"></i> Send Message');
        }
    }

    showSuccessModal() {
        // Create and show modal
        const modal = $(`
            <div class="modal" id="contact-success-modal">
                <div class="modal-content">
                    <span class="modal-close">&times;</span>
                    <div class="modal-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h3>Message Sent Successfully!</h3>
                    <p>Thank you for contacting Mzansi Zone. We have received your message and will get back to you within 24 hours.</p>
                    <button class="btn-confirm">OK</button>
                </div>
            </div>
        `);
        
        $('body').append(modal);
        modal.fadeIn();
        
        // Reset form
        this.resetForm();
    }

    closeModal() {
        $('#contact-success-modal').fadeOut(() => {
            $('#contact-success-modal').remove();
        });
    }

    handleOutsideClick(e) {
        if ($(e.target).is('#contact-success-modal')) {
            this.closeModal();
        }
    }

    resetForm() {
        $('.contact-form')[0].reset();
        $('.error-message').hide();
        $('.form-group').removeClass('error');
    }
}

// Initialize when document is ready
$(document).ready(function() {
    new ContactFormHandler();
});

// External map functions (keep these global)
function openGoogleMaps() {
    const address = '11 Klaff Ave, Musina, South Africa';
    window.open(`https://maps.google.com?q=${encodeURIComponent(address)}`, '_blank');
}

function openWaze() {
    const address = '11 Klaff Ave, Musina, South Africa';
    window.open(`https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`, '_blank');
}