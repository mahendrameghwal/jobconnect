import User from '../models/Userschema.js';
import Subscription from '../models/SubscriptionSchema.js';

const VerifySubscription = async (req, res, next) => {
    try {
        const userId = req.user._id;
        // Always fetch fresh user data to ensure latest subscription status
        const user = await User.findById(userId).populate('currentSubscription');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Admins have full access
        if (user.isAdmin) {
            return next();
        }

        const subscription = user.currentSubscription;

        // Check if subscription exists and is ACTIVE
        if (subscription && subscription.status === 'ACTIVE') {
            const now = new Date();
            if (now <= new Date(subscription.subEnddate)) {
                return next();
            }
        }

        // If not active or expired, return 402 Payment Required
        return res.status(402).json({
            message: 'Premium subscription required for this action',
            code: 'SUBSCRIPTION_REQUIRED'
        });
    } catch (error) {
        console.error('Subscription verification error:', error);
        return res.status(500).json({ message: 'Error verifying subscription status' });
    }
};

export default VerifySubscription;
