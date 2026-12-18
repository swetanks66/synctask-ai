import nodemailer from "nodemailer";

// Create reusable email transporter

function createTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    throw new Error("Email credentials are missing");
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT || 465),
    secure: process.env.EMAIL_SECURE === "true",

    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },

    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
}

// Send password reset email

export async function sendPasswordResetEmail(email, resetUrl) {
  const transporter = createTransporter();

  const expiresIn = process.env.PASSWORD_RESET_EXPIRES_MINUTES || 15;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,

    subject: "Reset your SyncTask AI password",

    text: `
Hello,

We received a request to reset your SyncTask AI password.

Reset your password using the following link:

${resetUrl}

This link expires in ${expiresIn} minutes.

If you did not request a password reset, ignore this email.

Regards,
SyncTask AI Team
    `,

    html: `
      <div style="
        max-width: 520px;
        margin: 30px auto;
        font-family: Arial, sans-serif;
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        overflow: hidden;
        color: #25232C;
      ">

        <div style="
          background: #8054D5;
          padding: 28px;
          text-align: center;
          color: white;
        ">
          <h1 style="margin: 0;">SyncTask AI</h1>
          <p style="margin-bottom: 0;">
            Intelligent Task Management
          </p>
        </div>

        <div style="padding: 32px;">

          <h2>Reset your password</h2>

          <p>Hello,</p>

          <p>
            We received a request to reset your
            SyncTask AI account password.
          </p>

          <p>
            Click the button below to create a new password.
          </p>

          <div style="text-align: center; margin: 32px 0;">
            <a href="${resetUrl}" style="
              background: #8054D5;
              color: white;
              padding: 14px 28px;
              border-radius: 8px;
              text-decoration: none;
              font-weight: bold;
              display: inline-block;
            ">
              Reset Password
            </a>
          </div>

          <p>
            This link expires in
            <strong>${expiresIn} minutes.</strong>
          </p>

          <p>
            If you did not request a password reset,
            you can safely ignore this email.
          </p>

          <hr style="
            border: none;
            border-top: 1px solid #e5e7eb;
            margin: 24px 0;
          " />

          <p>
            Regards,<br />
            <strong>SyncTask AI Team</strong>
          </p>

        </div>

        <div style="
          background: #F3F2F7;
          padding: 16px;
          text-align: center;
          font-size: 12px;
          color: #777;
        ">
          SyncTask AI | Stay organized. Stay focused.
        </div>

      </div>
    `,
  });
}
