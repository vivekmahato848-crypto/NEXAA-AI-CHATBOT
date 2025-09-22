// Test both the API key and chat functionality
async function testGeminiAPI() {
  const API_KEY = 'AIzaSyAkXvZZCCSOkAraX4Mt7Px34zikO9E7-kw';
  
  try {
    // First test: Check if we can list models
    console.log('1. Testing models endpoint...');
    const modelsResponse = await fetch(
      'https://generativelanguage.googleapis.com/v1/models',
      {
        headers: {
          'x-goog-api-key': API_KEY
        }
      }
    );
    
    console.log('Models Response Status:', modelsResponse.status);
    const modelsData = await modelsResponse.json();
    console.log('Models available:', modelsData.models?.length || 0);

    // Second test: Try a simple chat completion
    console.log('\n2. Testing chat completion...');
    const chatResponse = await fetch(
      'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': API_KEY
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "Hello, are you working?"
            }]
          }]
        })
      }
    );

    console.log('Chat Response Status:', chatResponse.status);
    const chatData = await chatResponse.json();
    console.log('Chat Response:', JSON.stringify(chatData, null, 2));

  } catch (error) {
    console.error('Error during API test:', error);
  }
}

testGeminiAPI();