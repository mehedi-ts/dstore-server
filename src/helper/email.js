const { transporter } = require("../config/nodemailer");
const { emailUser } = require("../secret");
const sendMailer = async ({ emailData }) => {
  const { to, subject, html } = emailData;
  try {
    const info = await transporter.sendMail({
      from: emailUser,
      to,
      subject,
      html,
    });

    console.log("Email sent:", info.messageId);

    return info;
  } catch (error) {
    console.log("Email sending failed:", error);
    throw error;
  }
};

module.exports = { sendMailer };
