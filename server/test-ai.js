import "dotenv/config";

import {
  generateDescription,
  generateSubtasks,
} from "./src/services/aiService.js";

async function testAI() {
  try {
    const task = {
      title: "Develop Authentication API",
      category: "Work",
      priority: "High",
    };

    const description = await generateDescription(task);

    console.log("\nGenerated Description:");
    console.log(description);

    const subtasks = await generateSubtasks({
      ...task,
      description: description.description,
    });

    console.log("\nGenerated Subtasks:");
    console.log(subtasks);

    console.log("\nAI service test successful.");
  } catch (error) {
    console.error("\nAI service test failed:");
    console.error(error.message);
    process.exitCode = 1;
  }
}

testAI();
