import User from "../models/User.js";

// GET /api/users/search?email=test@example.com
export const searchUserByEmail = async (req, res, next) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email query is required"
      });
    }

    // Do not allow searching yourself
    if (email.toLowerCase() === req.user.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: "You cannot search yourself"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    }).select("name email avatar isOnline");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    next(error);
  }
};
