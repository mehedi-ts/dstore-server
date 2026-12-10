require("dotenv").config();

const port = process.env.SERVER_PORT || 3002;
const mongoDbUrl = process.env.MONGODB_URL;
const jwtPrivateKey = process.env.JWT_PRIVATE_KEY;
const emailUser = process.env.EMAIL_USER;
const emailUserPass = process.env.EMAIL_USER_PASS;
const cloudinaryName = process.env.CLOUDINARY_CLOUD_NAME;
const cloudinaryKey = process.env.CLOUDINARY_API_KEY;
const cloudinarySecret = process.env.CLOUDINARY_API_SECRET;

module.exports = {
  port,
  mongoDbUrl,
  jwtPrivateKey,
  emailUser,
  emailUserPass,
  cloudinaryName,
  cloudinaryKey,
  cloudinarySecret,
};
