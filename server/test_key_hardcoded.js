import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = 'AIzaSyBXAXMVKXZF3gt7k6l81hoodiuSoLKEPls';

async function testKey() {
    console.log(`Testing key: ${API_KEY}`);
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        console.log('Sending request to gemini-pro...');
        const result = await model.generateContent('Say hello');
        const response = await result.response;
        const text = response.text();

        console.log('✅ SUCCESS! The key works.');
        console.log('Response:', text);
    } catch (error) {
        console.error('❌ FAILURE. The key is invalid or project is misconfigured.');
        console.error('Error details:', error.message);
    }
}

testKey();
