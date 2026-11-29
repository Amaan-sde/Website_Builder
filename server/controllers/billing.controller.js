const User = require('../models/user.model.js');
const Project = require('../models/project.model.js');
const crypto = require('crypto');
const Razorpay = require('razorpay');

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_U5uGO7t1GStmKc';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'VdhXMwqSC8nlm9DJpHVCRCwv';

const razorpay = new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET
});

const PLANS = {
    free: {
        id: 'free',
        name: 'Starter Developer',
        priceMonthly: 0,
        priceAnnual: 0,
        currency: 'INR',
        displayMonthly: '₹0',
        displayAnnual: '₹0',
        credits: 10,
        maxProjects: 3,
        features: [
            '10 AI Generations / month',
            '3 Active Deployed Projects',
            'All 24+ Curated Templates',
            'Standard Monaco & Visual Editor',
            'Instant ZIP Export',
            'Community Support'
        ]
    },
    pro: {
        id: 'pro',
        name: 'Professional Studio',
        priceMonthly: 799,
        priceAnnual: 649,
        currency: 'INR',
        displayMonthly: '₹799',
        displayAnnual: '₹649',
        credits: 500,
        maxProjects: 50,
        features: [
            '500 AI Generations / month',
            'Unlimited Active Projects',
            'Priority Gemini 2.0 Queue',
            '1-Click Automated SSL Cloud Hosting',
            'Full Source Code Export (ZIP & GitHub)',
            'Unlimited Version Snapshots',
            '24/7 Priority Support'
        ]
    },
    enterprise: {
        id: 'enterprise',
        name: 'Agency & Enterprise',
        priceMonthly: 2499,
        priceAnnual: 1999,
        currency: 'INR',
        displayMonthly: '₹2,499',
        displayAnnual: '₹1,999',
        credits: 2500,
        maxProjects: 500,
        features: [
            '2,500 AI Generations / month',
            'Dedicated Load-Balanced Containers',
            'Custom AI Models & Fine-Tuning',
            'Dedicated Edge CDN & Custom Domains',
            'Team Collaboration & Workspaces',
            '99.99% Guaranteed SLA',
            'Dedicated Success Engineer'
        ]
    }
};

exports.getPlans = async (req, res) => {
    return res.json({ plans: Object.values(PLANS) });
};

exports.getUsage = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('plan credits monthlyGenerations lastPaymentId billingCycle').lean();
        const projectCount = await Project.countDocuments({ owner: req.user._id });
        const planConfig = PLANS[user?.plan] || PLANS.free;

        return res.json({
            plan: user?.plan || 'free',
            planName: planConfig.name,
            creditsRemaining: user?.credits ?? 10,
            totalCredits: planConfig.credits,
            totalGenerations: user?.monthlyGenerations || 0,
            projectCount,
            maxProjects: planConfig.maxProjects,
            billingCycle: user?.billingCycle || 'monthly',
            lastPaymentId: user?.lastPaymentId || ''
        });
    } catch (err) {
        console.error('getUsage error:', err);
        return res.status(500).json({ message: 'Failed to load usage data' });
    }
};

exports.createOrder = async (req, res) => {
    try {
        const { planId = 'pro', billingCycle = 'monthly' } = req.body;
        const targetPlan = PLANS[planId];
        if (!targetPlan || planId === 'free') {
            return res.status(400).json({ message: 'Invalid subscription plan selected' });
        }

        const priceInINR = billingCycle === 'annual' ? targetPlan.priceAnnual * 12 : targetPlan.priceMonthly;
        const amountInPaise = Math.round(priceInINR * 100);

        const receiptId = `rcpt_${req.user._id.toString().slice(-6)}_${Date.now().toString().slice(-6)}`;

        const order = await razorpay.orders.create({
            amount: amountInPaise,
            currency: 'INR',
            receipt: receiptId,
            notes: {
                userId: req.user._id.toString(),
                userEmail: req.user.email || '',
                planId,
                planName: targetPlan.name,
                billingCycle
            }
        });

        return res.json({
            orderId: order.id,
            planId,
            planName: targetPlan.name,
            billingCycle,
            amount: order.amount,
            currency: order.currency,
            displayAmount: `₹${priceInINR.toLocaleString('en-IN')}`,
            keyId: RAZORPAY_KEY_ID
        });
    } catch (err) {
        console.error('createOrder error:', err);
        return res.status(500).json({
            message: err.error?.description || err.message || 'Failed to create Razorpay checkout order'
        });
    }
};

exports.verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            planId = 'pro',
            billingCycle = 'monthly'
        } = req.body;

        const targetPlan = PLANS[planId];
        if (!targetPlan) {
            return res.status(400).json({ message: 'Invalid plan selected' });
        }

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ message: 'Missing required Razorpay payment credentials' });
        }

        // Cryptographic HMAC-SHA256 signature verification
        const body = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSignature = crypto
            .createHmac('sha256', RAZORPAY_KEY_SECRET)
            .update(body)
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            console.error('Signature mismatch:', { expected: expectedSignature, received: razorpay_signature });
            return res.status(400).json({ message: 'Payment verification failed: Invalid cryptographic signature.' });
        }

        // Signature verified! Upgrade user in database
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            {
                plan: planId,
                $inc: { credits: targetPlan.credits },
                lastPaymentId: razorpay_payment_id,
                lastOrderId: razorpay_order_id,
                billingCycle
            },
            { new: true }
        ).select('-password -__v');

        return res.json({
            success: true,
            message: `Successfully upgraded to ${targetPlan.name} plan! ${targetPlan.credits} credits added.`,
            paymentId: razorpay_payment_id,
            user: updatedUser
        });
    } catch (err) {
        console.error('verifyPayment error:', err);
        return res.status(500).json({ message: 'Internal error during payment verification' });
    }
};
