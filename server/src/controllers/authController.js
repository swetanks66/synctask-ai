import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { sendPasswordResetEmail } from "../services/emailService.js";

// Register a new user

export async function registerUser(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
    });

    const token = generateToken(user._id, user.tokenVersion ?? 0);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    next(error);
  }
}

// Login an existing user

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id, user.tokenVersion ?? 0);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Get authenticated user

export function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
}

// Request password reset

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const genericResponse = {
      success: true,
      message:
        "If an account exists with this email, a password reset link will be sent.",
    };

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Prevent account enumeration

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    // Generate a secure random token

    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash the token before storing it

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const expiresIn = Number(process.env.PASSWORD_RESET_EXPIRES_MINUTES || 15);

    if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
      throw new Error("Invalid password reset expiration");
    }

    const resetExpires = new Date(Date.now() + expiresIn * 60 * 1000);

    // Build reset URL using trusted configuration

    const resetUrl = new URL(
      "/reset-password",
      process.env.CLIENT_URL || "http://localhost:5173",
    );

    resetUrl.searchParams.set("token", resetToken);

    // Save hashed token and expiration

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordResetToken: hashedToken,
          passwordResetExpires: resetExpires,
        },
      },
    );

    try {
      await sendPasswordResetEmail(user.email, resetUrl.toString());
    } catch (error) {
      // Remove only the token belonging to this request

      await User.updateOne(
        {
          _id: user._id,
          passwordResetToken: hashedToken,
        },
        {
          $unset: {
            passwordResetToken: "",
            passwordResetExpires: "",
          },
        },
      );

      console.error("Password reset email delivery failed");

      return res.status(200).json(genericResponse);
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    next(error);
  }
}

// Reset password using a valid reset token

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;

    // Hash the received token

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const tokenFilter = {
      passwordResetToken: hashedToken,
      passwordResetExpires: {
        $gt: new Date(),
      },
    };

    // Check whether the token is valid

    const user = await User.findOne(tokenFilter);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token",
      });
    }

    // Hash the new password

    const salt = await bcrypt.genSalt(12);

    const hashedPassword = await bcrypt.hash(password, salt);

    // Atomically update password and consume token

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        passwordResetToken: hashedToken,
        passwordResetExpires: {
          $gt: new Date(),
        },
      },
      {
        $set: {
          password: hashedPassword,
        },

        $unset: {
          passwordResetToken: "",
          passwordResetExpires: "",
        },

        $inc: {
          tokenVersion: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Password reset successful. Please sign in with your new password.",
    });
  } catch (error) {
    next(error);
  }
}
