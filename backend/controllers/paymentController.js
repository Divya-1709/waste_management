const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Pickup = require('../models/Pickup');

/**
 * @desc    Create a Stripe checkout session for a pickup
 * @route   POST /api/payments/create-checkout-session
 * @access  Private
 */
const createCheckoutSession = async (req, res) => {
    const { pickupId } = req.body;
    const userId = req.user._id;

    try {
        const pickup = await Pickup.findById(pickupId);

        if (!pickup) {
            return res.status(404).json({ error: 'Pickup not found.' });
        }

        if (pickup.userId.toString() !== userId.toString()) {
            return res.status(403).json({ error: 'You are not authorized to pay for this pickup.' });
        }

        if (pickup.paymentStatus === 'paid') {
            return res.status(400).json({ error: 'This pickup has already been paid for.' });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'inr', // Change to your currency
                        product_data: {
                            name: `Waste Pickup - ${pickup.wasteType}`,
                            description: `Payment for pickup request #${pickup._id.toString().slice(-6)}`,
                        },
                        unit_amount: pickup.finalAmount * 100, // Amount in smallest currency unit (e.g., paise)
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.FRONTEND_URL}/user-dashboard?payment=success`,
            cancel_url: `${process.env.FRONTEND_URL}/user-dashboard?payment=cancelled`,
            client_reference_id: pickupId, // Pass the pickupId to the webhook
        });

        res.json({ id: session.id });
    } catch (error) {
        console.error('Stripe session creation error:', error);
        res.status(500).json({ error: 'Failed to create payment session.' });
    }
};

/**
 * @desc    Handle Stripe webhook events (e.g., payment success)
 * @route   POST /api/payments/stripe-webhook
 * @access  Public
 */
const handleStripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error(`Webhook signature verification failed.`, err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const pickupId = session.client_reference_id;
        const paymentId = session.payment_intent;

        // Fulfill the purchase...
        await Pickup.findByIdAndUpdate(pickupId, {
            paymentStatus: 'paid',
            paymentId: paymentId,
        });
        console.log(`Payment successful for pickup: ${pickupId}`);
    }

    res.status(200).json({ received: true });
};

module.exports = { createCheckoutSession, handleStripeWebhook };