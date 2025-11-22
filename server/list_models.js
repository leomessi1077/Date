import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
        // For some versions of the SDK, listModels might be on the client or accessible differently.
        // But commonly we can try to just instantiate a model and run a test, 
        // or use the API directly if the SDK doesn't expose listModels easily in this version.
        // Let's try to just run a simple generation with a few common model names to see which one works.

        const modelsToTest = [
            'gemini-1.5-flash',
            'gemini-1.5-pro',
            'gemini-1.0-pro',
            'gemini-pro',
            'gemini-flash'
        ];

        console.log('Testing models...');

        for (const modelName of modelsToTest) {
            try {
                console.log(`Testing ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent('Hello');
                const response = await result.response;
                console.log(`✅ ${modelName} is WORKING!`);
                return; // Exit after finding the first working one
            } catch (error) {
                console.log(`❌ ${modelName} failed: ${error.message.split('\n')[0]}`);
            }
        }

        console.log('All models failed.');

    } catch (error) {
        console.error('Error:', error);
    }
}

listModels();
