import User from "../models/user.js";
import asyncHandler from "../middleware/async.js";
import ErrorResponse from "../utils/errorResponse.js";

export const getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find().select("-password");

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

export const getUserById = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select("-password");

  if (!user) {
    return next(
      new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const updateUserStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  if (!["active", "inactive", "suspended"].includes(status)) {
    return next(new ErrorResponse("Invalid status value", 400));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password");

  if (!user) {
    return next(
      new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
    );
  }

  if (user._id.toString() === req.user._id.toString()) {
    return next(new ErrorResponse("You cannot delete your own account", 400));
  }

  await user.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});
