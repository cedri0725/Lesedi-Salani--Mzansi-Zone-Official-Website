// Payment validation and processing
document.addEventListener('DOMContentLoaded', function() {
    const paymentForm = document.getElementById('payment-form');
    const confirmation = document.getElementById('confirmation');
    const orderItemsEl = document.getElementById('order-items');
    const orderTotalEl = document.getElementById('order-total');
    const payButton = document.getElementById('pay-button');
    const orderReferenceEl = document.getElementById('order-reference');
    const bankIndicator = document.getElementById('bank-indicator');
    const cardPaymentSection = document.getElementById('card-payment-section');
    const cashDeliverySection = document.getElementById('cash-delivery-section');

    let selectedPaymentMethod = 'card';
    let selectedBank = 'absa';

    // Bank detection patterns (first 4-6 digits)
    const bankPatterns = {
        'ABSA Bank': /^(4001|4002|4003|4004|4005|4006|4007|4008|4009|4010|4011|4012)/,
        'First National Bank (FNB)': /^(4009|4509|4909|4910|4911|4912)/,
        'Standard Bank': /^(4000|4500|4900|4913|4914|4915)/,
        'Nedbank': /^(4004|4504|4904|4916|4917|4918)/,
        'Capitec Bank': /^(4006|4506|4906|4919|4920|4921)/,
        'TymeBank': /^(4007|4507|4907|4922|4923|4924)/,
        'Investec': /^(4008|4508|4908|4925|4926|4927)/,
        'Other Bank': /^[0-9]{4,6}$/
    };

    // Card validation patterns
    const cardPatterns = {
        visa: /^4[0-9]{12}(?:[0-9]{3})?$/,
        mastercard: /^5[1-5][0-9]{14}$/,
    };

    // Generate random order reference
    function generateOrderReference() {
        return Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    // Load order details from localStorage
    function loadOrderDetails() {
        const paymentAmount = localStorage.getItem('paymentAmount');
        const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
        
        if (cartItems.length > 0) {
            orderItemsEl.innerHTML = '';
            cartItems.forEach(item => {
                const itemEl = document.createElement('div');
                itemEl.className = 'order-item';
                itemEl.innerHTML = `
                    <span>${item.name} x ${item.qty}</span>
                    <span>R${(item.price * item.qty).toFixed(2)}</span>
                `;
                orderItemsEl.appendChild(itemEl);
            });
        } else {
            orderItemsEl.innerHTML = '<div class="order-item"><span>No items in cart</span><span>R0</span></div>';
        }
        
        if (paymentAmount) {
            const total = parseFloat(paymentAmount).toFixed(2);
            orderTotalEl.textContent = total;
        } else {
            orderTotalEl.textContent = '0.00';
        }
    }

    // Detect bank from card number
    function detectBank(cardNumber) {
        const cleanNumber = cardNumber.replace(/[\s-]/g, '');
        const firstDigits = cleanNumber.substring(0, 6);
        
        for (const [bankName, pattern] of Object.entries(bankPatterns)) {
            if (pattern.test(firstDigits)) {
                return bankName;
            }
        }
        
        return 'Bank';
    }

    // Validate card number using Luhn algorithm
    function validateCardNumber(cardNumber) {
        const cleanNumber = cardNumber.replace(/[\s-]/g, '');
        
        if (!/^\d+$/.test(cleanNumber) || cleanNumber.length < 13 || cleanNumber.length > 19) {
            return false;
        }

        let sum = 0;
        let isEven = false;
        
        for (let i = cleanNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cleanNumber.charAt(i), 10);
            
            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }
            
            sum += digit;
            isEven = !isEven;
        }
        
        return sum % 10 === 0;
    }

    // Detect card type
    function detectCardType(cardNumber) {
        const cleanNumber = cardNumber.replace(/[\s-]/g, '');
        
        if (cardPatterns.visa.test(cleanNumber)) {
            return 'visa';
        } else if (cardPatterns.mastercard.test(cleanNumber)) {
            return 'mastercard';
        }
        
        return null;
    }

    // Validate email format
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validate South African phone number
    function validatePhone(phone) {
        const phoneRegex = /^(\+27|0)[6-8][0-9]{8}$/;
        const cleanPhone = phone.replace(/\s/g, '');
        return phoneRegex.test(cleanPhone);
    }

    // Validate expiry date
    function validateExpiry(expiry) {
        const expiryRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
        if (!expiryRegex.test(expiry)) return false;
        
        const [month, year] = expiry.split('/');
        const now = new Date();
        const currentYear = now.getFullYear() % 100;
        const currentMonth = now.getMonth() + 1;
        
        const expYear = parseInt(year, 10);
        const expMonth = parseInt(month, 10);
        
        if (expYear < currentYear) return false;
        if (expYear === currentYear && expMonth < currentMonth) return false;
        
        return true;
    }

    // Validate CVV
    function validateCVV(cvv, cardType) {
        if (!/^\d+$/.test(cvv)) return false;
        
        if (cardType === 'visa' || cardType === 'mastercard') {
            return cvv.length === 3;
        }
        
        return cvv.length >= 3 && cvv.length <= 4;
    }

    // Format card number with spaces
    function formatCardNumber(input) {
        const value = input.value.replace(/\D/g, '');
        const formattedValue = value.replace(/(\d{4})/g, '$1 ').trim();
        input.value = formattedValue;
        return value;
    }

    // Format expiry date
    function formatExpiryDate(input) {
        let value = input.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        input.value = value;
        return value;
    }

    // Show live message on screen
    function showLiveMessage(type, recipient, message, orderData = null) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'live-message';
        
        let headerIcon, headerText;
        
        if (type === 'email') {
            headerIcon = 'fas fa-envelope';
            headerText = 'Email Sent';
        } else if (type === 'sms') {
            headerIcon = 'fas fa-sms';
            headerText = 'SMS Sent';
        } else {
            headerIcon = 'fas fa-bell';
            headerText = 'Notification';
        }
        
        let content = '';
        if (orderData) {
            content = `
                <div class="message-content">
                    <strong>To:</strong> ${recipient}<br>
                    <strong>Order:</strong> MZ${orderData.reference}<br>
                    <strong>Total:</strong> R${orderData.total}<br>
                    <strong>Items:</strong> ${orderData.items.length} items<br><br>
                    ${message}
                </div>
            `;
        } else {
            content = `
                <div class="message-content">
                    <strong>To:</strong> ${recipient}<br><br>
                    ${message}
                </div>
            `;
        }
        
        messageDiv.innerHTML = `
            <div class="message-header">
                <i class="${headerIcon}"></i>
                ${headerText}
            </div>
            ${content}
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.parentNode.removeChild(messageDiv);
                }
            }, 300);
        }, 5000);
    }

    // Send live email notification
    function sendLiveEmail(email, orderData) {
        const message = `Thank you for your order! Your payment of R${orderData.total} was successful. We'll notify you when your order ships.`;
        
        showLiveMessage('email', email, message, orderData);
        
        console.log('📧 LIVE EMAIL SENT:', { to: email });
        
        return new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Send live SMS notification
    function sendLiveSMS(phone, orderData) {
        const message = `Mzansi Zone: Order MZ${orderData.reference} confirmed. Total: R${orderData.total}. Thank you for your purchase!`;
        
        showLiveMessage('sms', phone, message, orderData);
        
        console.log('📱 LIVE SMS SENT:', { to: phone });
        
        return new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Simulate payment processing - ALWAYS SUCCESSFUL FOR MOCK-UP
    function simulatePaymentProcessing(amount) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // ALWAYS SUCCESSFUL for mock-up testing
                resolve({
                    success: true,
                    message: 'Payment processed successfully',
                    transactionId: 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase()
                });
            }, 2000);
        });
    }

    // Update form validation based on payment method
    function updateFormValidation() {
        const isCardValid = selectedPaymentMethod === 'card' ? 
            validateCardNumber(document.getElementById('card-number').value.replace(/\s/g, '')) &&
            document.getElementById('card-holder').value.trim() &&
            validateExpiry(document.getElementById('expiry-date').value) &&
            validateCVV(document.getElementById('cvv').value, detectCardType(document.getElementById('card-number').value)) : true;

        const isCashValid = selectedPaymentMethod === 'cash' ?
            document.getElementById('first-name').value.trim() &&
            document.getElementById('last-name').value.trim() : true;

        const isCommonValid = validateEmail(document.getElementById('email').value) &&
            validatePhone(document.getElementById('phone').value);

        return isCardValid && isCashValid && isCommonValid;
    }

    // Update pay button state
    function updatePayButtonState() {
        const isValid = updateFormValidation();
        payButton.disabled = !isValid;
    }

    // Switch between payment methods
    function switchPaymentMethod(method) {
        selectedPaymentMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
        document.querySelector(`.payment-method[data-method="${method}"]`).classList.add('selected');
        
        // Show/hide appropriate sections
        if (method === 'card') {
            cardPaymentSection.style.display = 'block';
            cashDeliverySection.style.display = 'none';
        } else {
            cardPaymentSection.style.display = 'none';
            cashDeliverySection.style.display = 'block';
        }
        
        // Update button text
        payButton.innerHTML = method === 'card' ? 
            '<i class="fas fa-lock"></i> Pay Now' : 
            '<i class="fas fa-check"></i> Complete Order';
        
        // Update button state
        updatePayButtonState();
    }

    // Initialize payment method selection
    function initializePaymentMethodSelection() {
        const paymentMethods = document.querySelectorAll('.payment-method');
        
        if (paymentMethods.length === 0) {
            console.error('No payment method elements found');
            return;
        }
        
        paymentMethods.forEach(method => {
            method.addEventListener('click', function() {
                const methodType = this.getAttribute('data-method');
                if (methodType) {
                    switchPaymentMethod(methodType);
                }
            });
        });
        
        // Set initial state
        switchPaymentMethod(selectedPaymentMethod);
    }

    // Initialize bank selection
    function initializeBankSelection() {
        const bankOptions = document.querySelectorAll('.bank-option');
        
        if (bankOptions.length === 0) {
            console.error('No bank option elements found');
            return;
        }
        
        bankOptions.forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.bank-option').forEach(o => o.classList.remove('selected'));
                this.classList.add('selected');
                selectedBank = this.getAttribute('data-bank');
            });
        });
        
        // Set initial state
        const initialBankOption = document.querySelector('.bank-option[data-bank="absa"]');
        if (initialBankOption) {
            initialBankOption.classList.add('selected');
        }
    }

    // Initialize the page
    function initializePage() {
        console.log('Initializing payment page...');
        
        // Load order details first
        loadOrderDetails();

        // Initialize selections
        initializePaymentMethodSelection();
        initializeBankSelection();

        // Card number validation with bank detection
        const cardNumberInput = document.getElementById('card-number');
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', function(e) {
                const cardNumber = formatCardNumber(e.target);
                const cardType = detectCardType(cardNumber);
                const isValid = validateCardNumber(cardNumber);
                
                // Show/hide card type icons
                const visaIcon = document.getElementById('visa-icon');
                const mastercardIcon = document.getElementById('mastercard-icon');
                if (visaIcon) visaIcon.style.display = cardType === 'visa' ? 'block' : 'none';
                if (mastercardIcon) mastercardIcon.style.display = cardType === 'mastercard' ? 'block' : 'none';
                
                // Detect and show bank
                if (cardNumber.length >= 4) {
                    const bank = detectBank(cardNumber);
                    if (bankIndicator) {
                        bankIndicator.textContent = `Bank: ${bank}`;
                        bankIndicator.classList.add('visible');
                    }
                } else {
                    if (bankIndicator) bankIndicator.classList.remove('visible');
                }
                
                // Update validation states
                const cardNumberError = document.getElementById('card-number-error');
                const cardNumberSuccess = document.getElementById('card-number-success');
                
                if (cardNumber.length === 0) {
                    e.target.classList.remove('error', 'success');
                    if (cardNumberError) cardNumberError.style.display = 'none';
                    if (cardNumberSuccess) cardNumberSuccess.style.display = 'none';
                    if (bankIndicator) bankIndicator.classList.remove('visible');
                } else if (isValid) {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    if (cardNumberError) cardNumberError.style.display = 'none';
                    if (cardNumberSuccess) cardNumberSuccess.style.display = 'block';
                } else {
                    e.target.classList.remove('success');
                    e.target.classList.add('error');
                    if (cardNumberError) cardNumberError.style.display = 'block';
                    if (cardNumberSuccess) cardNumberSuccess.style.display = 'none';
                }
                
                updatePayButtonState();
            });
        }

        // Expiry date validation
        const expiryInput = document.getElementById('expiry-date');
        if (expiryInput) {
            expiryInput.addEventListener('input', function(e) {
                formatExpiryDate(e.target);
                const isValid = validateExpiry(e.target.value);
                const expiryError = document.getElementById('expiry-error');
                
                if (e.target.value.length === 0) {
                    e.target.classList.remove('error', 'success');
                    if (expiryError) expiryError.style.display = 'none';
                } else if (isValid) {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    if (expiryError) expiryError.style.display = 'none';
                } else {
                    e.target.classList.remove('success');
                    e.target.classList.add('error');
                    if (expiryError) expiryError.style.display = 'block';
                }
                
                updatePayButtonState();
            });
        }

        // CVV validation
        const cvvInput = document.getElementById('cvv');
        if (cvvInput) {
            cvvInput.addEventListener('input', function(e) {
                const cvv = e.target.value;
                const cardType = detectCardType(document.getElementById('card-number').value);
                const isValid = validateCVV(cvv, cardType);
                const cvvError = document.getElementById('cvv-error');
                
                if (cvv.length === 0) {
                    e.target.classList.remove('error', 'success');
                    if (cvvError) cvvError.style.display = 'none';
                } else if (isValid) {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    if (cvvError) cvvError.style.display = 'none';
                } else {
                    e.target.classList.remove('success');
                    e.target.classList.add('error');
                    if (cvvError) cvvError.style.display = 'block';
                }
                
                updatePayButtonState();
            });
        }

        // Email validation
        const emailInput = document.getElementById('email');
        if (emailInput) {
            emailInput.addEventListener('input', function(e) {
                const isValid = validateEmail(e.target.value);
                const emailError = document.getElementById('email-error');
                const emailSuccess = document.getElementById('email-success');
                
                if (e.target.value.length === 0) {
                    e.target.classList.remove('error', 'success');
                    if (emailError) emailError.style.display = 'none';
                    if (emailSuccess) emailSuccess.style.display = 'none';
                } else if (isValid) {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    if (emailError) emailError.style.display = 'none';
                    if (emailSuccess) emailSuccess.style.display = 'block';
                } else {
                    e.target.classList.remove('success');
                    e.target.classList.add('error');
                    if (emailError) emailError.style.display = 'block';
                    if (emailSuccess) emailSuccess.style.display = 'none';
                }
                
                updatePayButtonState();
            });
        }

        // Phone validation
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', function(e) {
                const isValid = validatePhone(e.target.value);
                const phoneError = document.getElementById('phone-error');
                const phoneSuccess = document.getElementById('phone-success');
                
                if (e.target.value.length === 0) {
                    e.target.classList.remove('error', 'success');
                    if (phoneError) phoneError.style.display = 'none';
                    if (phoneSuccess) phoneSuccess.style.display = 'none';
                } else if (isValid) {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    if (phoneError) phoneError.style.display = 'none';
                    if (phoneSuccess) phoneSuccess.style.display = 'block';
                } else {
                    e.target.classList.remove('success');
                    e.target.classList.add('error');
                    if (phoneError) phoneError.style.display = 'block';
                    if (phoneSuccess) phoneSuccess.style.display = 'none';
                }
                
                updatePayButtonState();
            });
        }

        // Card holder name validation
        const cardHolderInput = document.getElementById('card-holder');
        if (cardHolderInput) {
            cardHolderInput.addEventListener('input', function(e) {
                const cardHolderError = document.getElementById('card-holder-error');
                
                if (e.target.value.length === 0) {
                    e.target.classList.remove('error', 'success');
                    if (cardHolderError) cardHolderError.style.display = 'block';
                } else {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    if (cardHolderError) cardHolderError.style.display = 'none';
                }
                
                updatePayButtonState();
            });
        }

        // First name validation (Cash on Delivery)
        const firstNameInput = document.getElementById('first-name');
        if (firstNameInput) {
            firstNameInput.addEventListener('input', function(e) {
                const firstNameError = document.getElementById('first-name-error');
                
                if (e.target.value.length === 0) {
                    e.target.classList.remove('error', 'success');
                    if (firstNameError) firstNameError.style.display = 'block';
                } else {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    if (firstNameError) firstNameError.style.display = 'none';
                }
                
                updatePayButtonState();
            });
        }

        // Last name validation (Cash on Delivery)
        const lastNameInput = document.getElementById('last-name');
        if (lastNameInput) {
            lastNameInput.addEventListener('input', function(e) {
                const lastNameError = document.getElementById('last-name-error');
                
                if (e.target.value.length === 0) {
                    e.target.classList.remove('error', 'success');
                    if (lastNameError) lastNameError.style.display = 'block';
                } else {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    if (lastNameError) lastNameError.style.display = 'none';
                }
                
                updatePayButtonState();
            });
        }

        // Form submission
        if (paymentForm) {
            paymentForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                if (!updateFormValidation()) {
                    showNotification('Please fill in all required fields correctly.', 'error');
                    return;
                }

                // Show loading state
                payButton.classList.add('loading');
                payButton.disabled = true;

                // Get form data based on payment method
                const orderData = {
                    reference: generateOrderReference(),
                    items: JSON.parse(localStorage.getItem('cartItems') || '[]'),
                    total: document.getElementById('order-total').textContent,
                    email: document.getElementById('email').value,
                    phone: document.getElementById('phone').value,
                    paymentMethod: selectedPaymentMethod,
                    timestamp: new Date().toISOString()
                };

                // Add payment-specific data
                if (selectedPaymentMethod === 'card') {
                    orderData.cardType = detectCardType(document.getElementById('card-number').value);
                    orderData.bank = selectedBank;
                    orderData.cardHolder = document.getElementById('card-holder').value;
                } else {
                    orderData.customerName = `${document.getElementById('first-name').value} ${document.getElementById('last-name').value}`;
                }

                // Simulate payment processing for card payments
                if (selectedPaymentMethod === 'card') {
                    const paymentResult = await simulatePaymentProcessing(orderData.total);
                }

                // Generate order reference
                if (orderReferenceEl) {
                    orderReferenceEl.textContent = orderData.reference;
                }

                // Send LIVE notifications (appear on screen)
                await sendLiveEmail(orderData.email, orderData);
                await sendLiveSMS(orderData.phone, orderData);

                // Show success message
                if (paymentForm) paymentForm.style.display = 'none';
                if (confirmation) confirmation.style.display = 'block';
                
                const steps = document.querySelectorAll('.step');
                if (steps.length > 2) {
                    steps[2].classList.add('active');
                }
                
                // Clear cart
                localStorage.removeItem('cartItems');
                localStorage.removeItem('paymentAmount');
                
                // Save order to history
                saveOrderToHistory(orderData);
            });
        }

        // Initialize pay button state
        updatePayButtonState();
        
        console.log('Payment page initialized successfully');
    }

    // Save order to history
    function saveOrderToHistory(orderData) {
        const orderHistory = JSON.parse(localStorage.getItem('orderHistory') || '[]');
        const order = {
            id: orderData.reference,
            date: orderData.timestamp,
            items: orderData.items,
            total: orderData.total,
            paymentMethod: orderData.paymentMethod,
            status: 'completed'
        };
        orderHistory.unshift(order);
        localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
    }

    // Notification function
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 15px 20px;
            background: ${type === 'error' ? '#e74c3c' : '#2ecc71'};
            color: white;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: fadeInUp 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'fadeOutUp 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInUp {
            from { transform: translateX(-50%) translateY(20px); opacity: 0; }
            to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }
        @keyframes fadeOutUp {
            from { transform: translateX(-50%) translateY(0); opacity: 1; }
            to { transform: translateX(-50%) translateY(-20px); opacity: 0; }
        }
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .live-message {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
            overflow: hidden;
        }

        .message-header {
            background: #32cd32;
            color: white;
            padding: 10px 15px;
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 600;
        }

        .message-content {
            padding: 15px;
            font-size: 0.9rem;
            line-height: 1.4;
        }

        .message-content strong {
            color: #2c3e50;
        }
    `;
    document.head.appendChild(style);

    // Initialize the page
    initializePage();
});