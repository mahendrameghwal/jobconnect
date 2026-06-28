import Subscription from "../models/SubscriptionSchema.js";
import User from "../models/Userschema.js";

const checkExpiredSubscriptions = async () => {
  try {
    const now = new Date();
    const expiredSubscriptions = await Subscription.find({
      status: 'ACTIVE',
      subEnddate: { $lte: now }
    });

    for (let subscription of expiredSubscriptions) {
      subscription.status = 'EXPIRED';
      await subscription.save();

      // Remove current subscription from user and move to history
      await User.findByIdAndUpdate(subscription.user, {
        $unset: { currentSubscription: 1 },
        $addToSet: { subscriptionHistory: subscription._id }
      });

      console.log(`Subscription ${subscription._id} expired for user ${subscription.user}`);
    }
  } catch (err) {
    console.error("Subscription expiration error:", err);
  }
};
export default checkExpiredSubscriptions;