// Test script for Gemini API key
import { GoogleGenerativeAI } from '@google/generative-ai';

async function testGeminiKey() {
  const key = process.env.GEMINI_API_KEY;
  
  if (!key) {
    console.error("❌ API key: MISSING — check your environment variables (.env, deployment settings)");
    return;
  }
  
  console.log("📝 API key: loaded (value hidden)");
  
  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    console.log("🔄 Testing API connection...");
    
    const result = await model.generateContent("Hello, this is a test message. Please respond with 'OK' if you receive this.");
    const response = await result.response;
    const text = response.text();
    
    console.log("✅ API Test successful!");
    console.log("Response:", text);
  } catch (error: any) {
    console.error("❌ API Test failed:", error.message);
    if (error.message.includes("API key not valid")) {
      console.error("The API key appears to be invalid or unauthorized");
    }
    if (error.response?.status === 429) {
      console.error("Rate limit exceeded - try again later");
    }
  }
}

// Run the test
testGeminiKey().catch(e => console.error("Test failed with error:", e));