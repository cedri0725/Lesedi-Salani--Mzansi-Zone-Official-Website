// Form Validation and Enhancement
class EnquiryFormValidator {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabNavigation();
        this.setupAccordion();
        this.setupInputIcons();
    }

    setupEventListeners() {
        // Character counter
        $('#message').on('input', this.handleCharacterCount.bind(this));
        
        // Urgency buttons
        $('.urgency-btn').on('click', this.handleUrgencySelection.bind(this));
        
        // File upload
        $('#attachment').on('change', this.handleFileUpload.bind(this));
        
        // Form submission
        $('.enquiry-form').on('submit', this.handleFormSubmission.bind(this));
        
        // Real-time validation
        $('input, select, textarea').on('blur', this.validateField.bind(this));
        $('input, textarea').on('input', this.handleInputChange.bind(this));
        
        // Modal handlers
        $('.modal-close, .btn-confirm').on('click', this.closeModal.bind(this));
        $(window).on('click', this.handleOutsideClick.bind(this));
    }

    setupTabNavigation() {
        $('.tab-header').on('click', (e) => {
            const targetTab = $(e.target).data('tab');
            this.switchTab(targetTab);
        });
    }

setupAccordion() {
    console.log('Setting up accordions for enquiry page...');
    
    // Only target FAQ accordions in the enquiry page
    $('#faq .accordion-header').off('click').on('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('FAQ accordion clicked');
        
        const $this = $(this);
        const $accordion = $this.closest('.accordion');
        const $content = $this.next('.accordion-content');
        const $icon = $this.find('i');
        
        // Check if current accordion is active
        const isActive = $accordion.hasClass('active');
        
        // Close all other FAQ accordions
        $('#faq .accordion').not($accordion).removeClass('active');
        $('#faq .accordion').not($accordion).find('.accordion-content').css('max-height', '0');
        $('#faq .accordion').not($accordion).find('i').removeClass('fa-chevron-up').addClass('fa-chevron-down');
        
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

    // Initialize all FAQ accordions as closed
    $('#faq .accordion-content').css('max-height', '0');
    console.log('Enquiry page accordions initialized');
}

    setupInputIcons() {
        // Handle input icon behavior
        $('input, textarea').on('focus', function() {
            $(this).siblings('.input-icon').css({
                'left': 'auto',
                'right': '0.75rem',
                'color': '#3498db'
            });
        }).on('blur', function() {
            if (!$(this).val().trim()) {
                $(this).siblings('.input-icon').css({
                    'left': '0.75rem',
                    'right': 'auto',
                    'color': '#6c757d'
                });
            }
        });

        // Initialize icons based on existing values
        $('input, textarea').each(function() {
            if ($(this).val().trim()) {
                $(this).siblings('.input-icon').css('opacity', '0');
            }
        });
    }

    handleInputChange(e) {
        const field = $(e.target);
        const value = field.val().trim();
        const icon = field.siblings('.input-icon');
        
        // Show/hide icon based on content
        if (value) {
            icon.css('opacity', '0');
        } else {
            icon.css('opacity', '1');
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

    handleCharacterCount(e) {
        const count = $(e.target).val().length;
        $('#char-counter').text(count);
        
        if (count > 1000) {
            $(e.target).addClass('error');
            this.showError($(e.target).attr('id'), 'Message must be less than 1000 characters');
        } else {
            $(e.target).removeClass('error');
            this.hideError($(e.target).attr('id'));
        }
    }

    handleUrgencySelection(e) {
        $('.urgency-btn').removeClass('active');
        $(e.target).addClass('active');
    }

    handleFileUpload(e) {
        const files = e.target.files;
        const preview = $('#file-preview');
        preview.empty();
        
        if (files.length > 0) {
            for (let file of files) {
                // Validate file type and size
                if (!this.validateFile(file)) {
                    continue;
                }
                
                preview.append(`
                    <div class="file-item">
                        <i class="fas fa-file"></i>
                        <span>${file.name}</span>
                        <small>(${(file.size / 1024).toFixed(1)} KB)</small>
                        <button type="button" class="remove-file" data-file="${file.name}">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `);
            }
            
            // Add remove file functionality
            $('.remove-file').on('click', this.handleRemoveFile.bind(this));
        }
    }

    validateFile(file) {
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain'];
        const maxSize = 5 * 1024 * 1024; // 5MB
        
        if (!validTypes.includes(file.type)) {
            alert(`File type ${file.type} is not supported. Please upload JPEG, PNG, GIF, PDF, or TXT files.`);
            return false;
        }
        
        if (file.size > maxSize) {
            alert('File size must be less than 5MB.');
            return false;
        }
        
        return true;
    }

    handleRemoveFile(e) {
        const fileName = $(e.target).closest('.remove-file').data('file');
        $(e.target).closest('.file-item').remove();
        
        // Update file input
        const fileInput = $('#attachment')[0];
        const dt = new DataTransfer();
        
        for (let file of fileInput.files) {
            if (file.name !== fileName) {
                dt.items.add(file);
            }
        }
        
        fileInput.files = dt.files;
    }

    validateField(e) {
        const field = $(e.target);
        const fieldId = field.attr('id');
        const value = field.val().trim();
        
        this.hideError(fieldId);
        
        switch (fieldId) {
            case 'name':
                if (!this.validateRequired(value)) {
                    this.showError(fieldId, 'Full name is required');
                } else if (!this.validateMinLength(value, 2)) {
                    this.showError(fieldId, 'Name must be at least 2 characters long');
                }
                break;
                
            case 'email':
                if (!this.validateRequired(value)) {
                    this.showError(fieldId, 'Email address is required');
                } else if (!this.validateEmail(value)) {
                    this.showError(fieldId, 'Please enter a valid email address');
                }
                break;
                
            case 'phone':
                if (value && !this.validatePhone(value)) {
                    this.showError(fieldId, 'Please enter a valid South African phone number');
                }
                break;
                
            case 'enquiry-type':
                if (!this.validateRequired(value)) {
                    this.showError(fieldId, 'Please select an enquiry type');
                }
                break;
                
            case 'message':
                if (!this.validateRequired(value)) {
                    this.showError(fieldId, 'Message is required');
                } else if (!this.validateMinLength(value, 10)) {
                    this.showError(fieldId, 'Message must be at least 10 characters long');
                } else if (!this.validateMaxLength(value, 1000)) {
                    this.showError(fieldId, 'Message must be less than 1000 characters');
                }
                break;
        }
    }

    async handleFormSubmission(e) {
        e.preventDefault();
        
        // Validate all fields
        if (!this.validateForm()) {
            this.showGeneralError('Please fix the errors in the form before submitting.');
            return;
        }
        
        // Get form data
        const formData = this.getFormData();
        
        // Show loading state
        this.setLoadingState(true);
        
        try {
            // Submit form via AJAX
            await this.submitForm(formData);
            
            // Show success
            this.showSuccessModal();
            
        } catch (error) {
            console.error('Form submission error:', error);
            this.showGeneralError('Sorry, there was an error submitting your enquiry. Please try again.');
        } finally {
            this.setLoadingState(false);
        }
    }

    validateForm() {
        let isValid = true;
        
        // Validate each required field
        const fieldsToValidate = [
            { id: 'name', validator: (v) => this.validateRequired(v) && this.validateMinLength(v, 2) },
            { id: 'email', validator: (v) => this.validateRequired(v) && this.validateEmail(v) },
            { id: 'enquiry-type', validator: (v) => this.validateRequired(v) },
            { id: 'message', validator: (v) => this.validateRequired(v) && this.validateMinLength(v, 10) && this.validateMaxLength(v, 1000) }
        ];
        
        fieldsToValidate.forEach(field => {
            const value = $(`#${field.id}`).val().trim();
            if (!field.validator(value)) {
                this.showError(field.id, this.getErrorMessage(field.id));
                isValid = false;
            }
        });
        
        // Validate phone if provided
        const phone = $('#phone').val().trim();
        if (phone && !this.validatePhone(phone)) {
            this.showError('phone', 'Please enter a valid South African phone number');
            isValid = false;
        }
        
        return isValid;
    }

    getFormData() {
        const urgency = $('.urgency-btn.active').data('urgency') || 'high';
        
        return {
            name: $('#name').val().trim(),
            email: $('#email').val().trim(),
            phone: $('#phone').val().trim(),
            company: $('#company').val().trim(),
            enquiryType: $('#enquiry-type').val(),
            product: $('#product').val(),
            urgency: urgency,
            message: $('#message').val().trim(),
            newsletter: $('#newsletter').is(':checked'),
            files: $('#attachment')[0].files
        };
    }

    async submitForm(formData) {
        // Create FormData object for file upload
        const submitData = new FormData();
        
        // Append form fields
        Object.keys(formData).forEach(key => {
            if (key !== 'files') {
                submitData.append(key, formData[key]);
            }
        });
        
        // Append files
        for (let file of formData.files) {
            submitData.append('attachments', file);
        }
        
        // Simulate API call - replace with your actual endpoint
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate random success/failure for demo
                if (Math.random() > 0.1) { // 90% success rate for demo
                    resolve({
                        success: true,
                        message: 'Enquiry submitted successfully',
                        reference: 'MZ' + Date.now()
                    });
                } else {
                    reject(new Error('Server error occurred'));
                }
            }, 2000);
        });
    }

    // Validation helper methods
    validateRequired(value) {
        return value && value.trim().length > 0;
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePhone(phone) {
        // South African phone number validation
        const phoneRegex = /^(\+27|0)[6-8][0-9]{8}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    validateMinLength(value, minLength) {
        return value.length >= minLength;
    }

    validateMaxLength(value, maxLength) {
        return value.length <= maxLength;
    }

    getErrorMessage(fieldId) {
        const messages = {
            'name': 'Please enter your full name (minimum 2 characters)',
            'email': 'Please enter a valid email address',
            'enquiry-type': 'Please select an enquiry type',
            'message': 'Please enter a message (10-1000 characters)'
        };
        return messages[fieldId] || 'This field is required';
    }

    // UI helper methods
    showError(fieldId, message) {
        $(`#${fieldId}`).addClass('error');
        let errorElement = $(`#${fieldId}-error`);
        
        if (errorElement.length === 0) {
            $(`#${fieldId}`).after(`<div class="error-message" id="${fieldId}-error">${message}</div>`);
        } else {
            errorElement.text(message).show();
        }
    }

    hideError(fieldId) {
        $(`#${fieldId}`).removeClass('error');
        $(`#${fieldId}-error`).hide();
    }

    showGeneralError(message) {
        // Create a simple notification
        const notification = $(`
            <div class="error-notification" style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: #e74c3c;
                color: white;
                padding: 15px 20px;
                border-radius: 5px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 10000;
                animation: slideInRight 0.3s ease;
            ">
                ${message}
            </div>
        `);
        
        $('body').append(notification);
        
        setTimeout(() => {
            notification.fadeOut(() => notification.remove());
        }, 5000);
    }

    setLoadingState(loading) {
        const submitBtn = $('.btn-submit');
        
        if (loading) {
            submitBtn.prop('disabled', true).addClass('loading').html('<i class="fas fa-spinner fa-spin"></i> Processing...');
        } else {
            submitBtn.prop('disabled', false).removeClass('loading').html('<i class="fas fa-paper-plane"></i> Send Enquiry');
        }
    }

    showSuccessModal() {
        $('#confirmation-modal').fadeIn();
        
        // Reset form
        this.resetForm();
    }

    closeModal() {
        $('#confirmation-modal').fadeOut();
    }

    handleOutsideClick(e) {
        if ($(e.target).is('#confirmation-modal')) {
            this.closeModal();
        }
    }

    resetForm() {
        $('.enquiry-form')[0].reset();
        $('#char-counter').text('0');
        $('#file-preview').empty();
        $('.urgency-btn').removeClass('active');
        $('.urgency-btn[data-urgency="high"]').addClass('active');
        $('.error-message').hide();
        $('.form-group').removeClass('error');
        
        // Reset input icons
        $('.input-icon').css({
            'left': '0.75rem',
            'right': 'auto',
            'color': '#6c757d',
            'opacity': '1'
        });
    }
}

// Initialize when document is ready
$(document).ready(function() {
    new EnquiryFormValidator();
});

// Phone number formatting
$(document).on('input', '#phone', function(e) {
    let phone = e.target.value.replace(/\D/g, '');
    
    if (phone.startsWith('0')) {
        if (phone.length <= 3) {
            e.target.value = phone;
        } else if (phone.length <= 6) {
            e.target.value = phone.replace(/(\d{3})(\d{0,3})/, '$1 $2');
        } else {
            e.target.value = phone.replace(/(\d{3})(\d{3})(\d{0,4})/, '$1 $2 $3');
        }
    } else if (phone.startsWith('27')) {
        if (phone.length <= 2) {
            e.target.value = '+' + phone;
        } else if (phone.length <= 4) {
            e.target.value = '+' + phone.replace(/(\d{2})(\d{0,2})/, '$1 $2');
        } else if (phone.length <= 7) {
            e.target.value = '+' + phone.replace(/(\d{2})(\d{2})(\d{0,3})/, '$1 $2 $3');
        } else {
            e.target.value = '+' + phone.replace(/(\d{2})(\d{2})(\d{3})(\d{0,4})/, '$1 $2 $3 $4');
        }
    }
});