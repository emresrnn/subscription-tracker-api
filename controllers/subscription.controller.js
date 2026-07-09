import Subscription from "../models/subscription.models.js";

export const createSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.create({
      ...req.body,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: subscription
    });
    
  } catch (error) {
    next(error);
  }
}

export const getUserSubscriptions = async (req, res, next) => {
  try {
    if(req.user.id !== req.params.id) {
      const error = new Error("You are not the owner of this account.");
      error.statusCode = 401;
      throw error;
    }

    const subscriptions= await Subscription.find({ user: req.params.id });

    res.status(200).json({
      success: true,
      data: subscriptions
    });
    
  } catch (error) {
    next(error);
  }
}

export const getSubscriptions = async (req, res, next) => {
  try {
    let filter = {};

    if(req.query.status) filter.status = req.query.status;
    if(req.query.category) filter.category = req.query.category;
    if(req.query.frequency) filter.frequency = req.query.frequency;

    const subscriptions = await Subscription.find(filter)
    .populate('user', 'name')
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      results: subscriptions.length,
      data: subscriptions
    });
  
  } catch (error) {
    next(error);
  }
}

export const getSubscriptionById = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({ _id: req.params.id }).populate("user", "name");
    
    if(!subscription) {
      const error = new Error("No subcription with this id.");
      error.statusCode = 404;
      throw error;
    }
    res.status(200).json({
      success: true,
      data: subscription
    });
  } catch (error) {
    next(error);
    
  }
}
 
export const updateSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findById(req.params.id);
    if(!subscription) {
      const error = new Error("Subscription not found");
      error.statusCode = 404;
      throw error;
    }

    Object.assign(subscription, req.body);
    
    const updatedSubscription = await subscription.save();

    res.status(200).json({
      success: true,
      data: updatedSubscription,
    });
  } catch (error) {
    next(error);
    
  }
}

export const deleteSubscription =  async (req, res, next) => {
  try {
    await Subscription.findByIdAndDelete(req.params.id);

    res.status(204).json({
      success: true,
      data: null,
      message: "Subscription deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

export const getUpcomingRenewals = async (req, res, next) => {
  try {
    const today = new Date();
    const days3 = new Date();
    days3.setDate(today.getDate() + 3);
    const subcriptions = await Subscription.find({ renewalDate: { $gte: today, $lte: days3 }}).populate("user", "name").sort({ renewalDate: 1 });
    if(!subcriptions) {
      const error = new Error("No subcriptions found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      results: subcriptions.length,
      data: subcriptions
    });
    
  } catch (error) {
    next(error);
  }
} 

export const cancelSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findById(req.params.id).populate("user", "name");
    if(!subscription) {
      const error = new Error("No subcription with this id.");
      error.statusCode = 404;
      throw error;
    }

    if(req.user._id.toString() !== subscription.user._id.toString()) {
      const error = new Error("You are not the owner of this subscription.");
      error.statusCode = 401;
      throw error;
    }

    subscription.status = "cancelled";
    await subscription.save();

    res.status(200).json({
      success: true,
      data: subscription,
    });
    
  } catch (error) {
    next(error);
  }
}