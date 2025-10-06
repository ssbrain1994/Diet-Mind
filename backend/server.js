import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { OpenAI } from 'openai/client.js';

dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY }); // <-- Add this line

const app = express();
// ...existing code...

const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'DietMind API is running',
    timestamp: new Date().toISOString()
  });
});

app.post('/generate-meals', async (req, res) => {
  try {
    const { dietaryPreference, allergies, ageStage, medicalConditions, activityLevel } = req.body;

    // Compose prompt using user inputs
    const prompt = `
You are a helpful nutrition expert. Based on the following user info:
- Dietary Preference: ${dietaryPreference}
- Allergies: ${allergies.length ? allergies.join(', ') : 'None'}
- Age Stage: ${ageStage}
- Medical Conditions: ${medicalConditions.length ? medicalConditions.join(', ') : 'None'}
- Activity Level: ${activityLevel}

Generate two Indian dishes each for breakfast, lunch, and dinner. For each dish, include:
1. Name of the dish
2. Health benefits (no preparation steps)
Then provide:
- Three recommended foods based on the user's profile
- Three foods to avoid based on the user's profile

Format your response clearly in JSON with keys: breakfast, lunch, dinner (each an array of objects with dish and benefits), recommendedFoods, foodsToAvoid.
`;

    // Call OpenAI
    const completion = await openai.createChatCompletion({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 800,
      temperature: 0.8,
    });

    // Extract and parse the response content
    const responseContent = completion.data.choices[0].message.content;

    // Attempt to parse JSON from responseContent
    let parsedData;
    try {
      parsedData = JSON.parse(responseContent);
    } catch {
      // If not valid JSON, wrap in message object
      parsedData = { message: responseContent };
    }

    res.json(parsedData);
  } catch (error) {
    console.error('Error generating meals:', error);
    res.status(500).json({ error: 'Failed to generate meals' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
