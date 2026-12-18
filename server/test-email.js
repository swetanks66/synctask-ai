import "dotenv/config";

import { sendPasswordResetEmail } from "./src/services/emailService.js";

async function testEmail() {
  try {
    console.log("Testing email delivery...");

    await sendPasswordResetEmail(
      process.env.EMAIL_USER,
      "http://localhost:5173/reset-password?token=test-token",
    );

    console.log("Email sent successfully!");
  } catch (error) {
    console.error("Email delivery failed:", error.message);
    process.exitCode = 1;
  }
}

testEmail();
