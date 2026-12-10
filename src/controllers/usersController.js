const createHttpError = require("http-errors");
const User = require("../models/userModel");
const { successResponseHandler } = require("../utils/responsehandler");
const getItemById = require("../services/getItemById");
const { createJSONWebToken } = require("../helper/jsonWebToken");
const { jwtPrivateKey } = require("../secret");
const { sendMailer } = require("../helper/email");
const jwt = require("jsonwebtoken");

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.exists({ email: email });
    if (userExists) {
      throw createHttpError(
        409,
        "user with this email alrady exist. please login",
      );
    }
    //create jwt
    const token = createJSONWebToken(
      { name, email, password },
      jwtPrivateKey,
      "10m",
    );
    const verificationLink = `http://localhost:3000/api/users/verify/${token}`;
    const emailData = {
      to: email,
      subject: "Verify Your Email Address – Complete Your Registration",
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #f8fafc; border-radius: 12px;">
  <h1 style="color: #2563eb;">Welcome, ${name}! 🎉</h1>

  <p style="color: #334155; font-size: 16px;">
    Thank you for joining us! We're excited to have you on board.
  </p>

  <p style="color: #334155;">
    To complete your registration and activate your account,
    please verify your email address by clicking the button below.
  </p>

  <a href="${verificationLink}"
     style="display: inline-block; padding: 14px 28px; background: #2563eb; color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">
    Verify My Email
  </a>

  <p style="color: #64748b; font-size: 14px; margin-top: 25px;">
    This verification link will expire in 10 minutes.
  </p>

  <p style="color: #64748b; font-size: 13px;">
    If you didn't create an account, you can safely ignore this email.
  </p>

  <hr style="border: none; border-top: 1px solid #e2e8f0;">

  <p style="color: #94a3b8; font-size: 12px; text-align: center;">
    © 2026 Your App. All rights reserved.
  </p>
</div>
`,
    };

    //send this token in user email
    // await sendMailer({ emailData });

    return successResponseHandler(res, {
      statusCode: 201,
      message:
        "Registration successful! Please check your email to verify your account and complete the registration process.",
      payload: { token },
    });
  } catch (error) {
    next(error);
  }
};
const varifyUser = async (req, res, next) => {
  try {
    const token = req.params.token;
    const decode = jwt.verify(token, jwtPrivateKey);
    const { name, email, password } = decode;
    const userExist = await User.exists({ email: email });
    if (userExist) {
      throw createHttpError(409, "User already verified. Please login.");
    }
    await User.create({
      name,
      email,
      password,
    });

    successResponseHandler(res, {
      statusCode: 201,
      message:
        "Email verified successfully. Your account has been created. Please login.",
    });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const search = req.query.search || "";
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 3);

    const searchRegExp = new RegExp(".*" + search + ".*", "i");

    const filter = {
      isAdmin: { $ne: true },
      $or: [
        { name: { $regex: searchRegExp } },
        { email: { $regex: searchRegExp } },
      ],
    };
    const users = await User.find(filter)
      .limit(limit)
      .skip((page - 1) * limit);

    const usersCount = await User.countDocuments(filter);
    // return res.status(200).send({
    //   success: true,
    //   message: "all users are returnd successfully",
    //   totalUsers: usersCoutn,
    //   pagination: {
    //     totalPages: Math.ceil(usersCoutn / limit),
    //     curentPage: page,
    //     nextPage: page >= Math.ceil(usersCoutn / limit) ? null : page + 1,
    //     previousPage: page === 1 ? null : page - 1,
    //   },
    //   users,
    // });

    return successResponseHandler(res, {
      statusCode: 200,
      message: "users are returnd successfully",
      payload: {
        totalUsers: usersCount,
        pagination: {
          totalPages: Math.ceil(usersCount / limit),
          currntPage: page,
          nextPage: page >= Math.ceil(usersCount / limit) ? null : page + 1,
          previousPage: page === 1 ? null : page - 1,
        },
        users,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    const user = await getItemById(id, User);

    return successResponseHandler(res, {
      statusCode: 200,
      message: "user returnd successfully",
      payload: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};
const deleteUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    await getItemById(id, User);
    const deletedUser = await User.findOneAndDelete({
      _id: id,
      isAdmin: false,
    });

    if (!deletedUser) {
      throw createHttpError(403, "User not found or cannot be deleted");
    }

    return successResponseHandler(res, {
      statusCode: 200,
      message: "user deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = { getUsers, getUser, deleteUser, registerUser, varifyUser };
