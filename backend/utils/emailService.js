const nodemailer = require("nodemailer");

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false, // MUST be false for 587
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    transporter.verify((err, success) => {
      if (err) {
        console.error("❌ SMTP CONFIG ERROR:", err.message);
      } else {
        console.log("✅ SMTP READY");
      }
    });
  }
  return transporter;
}

async function sendViolationAlert(violation) {
  console.log("🚨 Sending violation email...");

  if (!process.env.ADMIN_EMAIL) {
    console.error("❌ ADMIN_EMAIL not set");
    return;
  }

  const trans = getTransporter();

  try {
    await trans.sendMail({
      from: `"Compliance Alert" <${process.env.SMTP_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `[Compliance Alert] ${violation.category} exceeded`,
      html: `
        <h2>Violation Alert</h2>
        <p><b>Category:</b> ${violation.category}</p>
        <p><b>Message:</b> ${violation.message}</p>
      `
    });

    console.log("✅ Email SENT successfully");
  } catch (err) {
    console.error("❌ Email send FAILED:", err.message);
  }
}

module.exports = { sendViolationAlert };
