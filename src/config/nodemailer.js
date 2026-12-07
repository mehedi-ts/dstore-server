const nodemailer = require("nodemailer");
const { emailUser, emailUserPass } = require("../secret");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: emailUser,
    pass: emailUserPass,
  },
});

module.exports = { transporter };
