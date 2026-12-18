import readline from "node:readline/promises";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function reset(token, password) {
  const response = await fetch(
    "http://localhost:5001/api/auth/reset-password",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        password,
      }),
    },
  );

  return {
    status: response.status,
    data: await response.json(),
  };
}

async function runTest() {
  try {
    const token = (await rl.question("Enter test reset token: ")).trim();

    rl.close();

    if (!/^[a-f0-9]{64}$/.test(token)) {
      throw new Error("Invalid token format");
    }

    console.log("Starting concurrent reset requests...");

    const results = await Promise.all([
      reset(token, "ConcurrentTest@2026A"),
      reset(token, "ConcurrentTest@2026B"),
    ]);

    console.log("Request A:", results[0]);
    console.log("Request B:", results[1]);

    const statuses = results
      .map((result) => result.status)
      .sort((a, b) => a - b);

    if (statuses[0] === 200 && statuses[1] === 400) {
      console.log("PASS: Only one request succeeded.");

      console.log("Successful request:", results[0].status === 200 ? "A" : "B");
    } else {
      console.error("FAIL: Unexpected results.");
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
}

runTest();
