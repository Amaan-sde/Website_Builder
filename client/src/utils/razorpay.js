import api from '../lib/api';

/**
 * Loads the Razorpay checkout.js script dynamically if not already available
 */
export function loadRazorpayScript() {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            return resolve(true);
        }
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

/**
 * Initiates a full end-to-end Razorpay Checkout flow:
 * 1. Calls /api/billing/create-order to create an authenticated server order
 * 2. Launches the official Razorpay Checkout modal
 * 3. On success, posts signature & payment ID to /api/billing/verify
 * 4. Resolves with upgraded user details
 */
export async function initiateRazorpayCheckout({ planId = 'pro', billingCycle = 'monthly', user = null }) {
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded || !window.Razorpay) {
        throw new Error('Razorpay SDK failed to load. Please check your internet connection and try again.');
    }

    // Step 1: Create Order on Backend
    const orderRes = await api.post('/api/billing/create-order', {
        planId,
        billingCycle
    });

    const orderData = orderRes.data;

    // Step 2: Open Razorpay Checkout Modal
    return new Promise((resolve, reject) => {
        const options = {
            key: orderData.keyId,
            amount: orderData.amount,
            currency: orderData.currency || 'INR',
            name: 'Code2Cloud AI OS',
            description: `${orderData.planName} (${billingCycle === 'annual' ? 'Annual Billing' : 'Monthly Billing'})`,
            image: '/favicon.svg',
            order_id: orderData.orderId,
            prefill: {
                name: user?.userName || '',
                email: user?.email || '',
                contact: ''
            },
            notes: {
                planId,
                billingCycle
            },
            theme: {
                color: '#4f46e5',
                backdrop_color: 'rgba(5, 7, 15, 0.85)'
            },
            modal: {
                ondismiss: function () {
                    reject(new Error('Payment checkout cancelled'));
                }
            },
            handler: async function (response) {
                try {
                    // Step 3: Cryptographic Server Verification
                    const verifyRes = await api.post('/api/billing/verify', {
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                        planId,
                        billingCycle
                    });

                    resolve({
                        success: true,
                        message: verifyRes.data.message || `Upgraded to ${orderData.planName}!`,
                        user: verifyRes.data.user,
                        paymentId: response.razorpay_payment_id
                    });
                } catch (verifyErr) {
                    reject(new Error(verifyErr.response?.data?.message || 'Payment signature verification failed.'));
                }
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp) {
            reject(new Error(resp.error?.description || 'Payment transaction failed.'));
        });
        rzp.open();
    });
}
