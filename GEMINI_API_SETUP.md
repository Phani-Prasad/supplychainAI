# 🧠 Gemini API Setup Guide

## 🔑 **3 Ways to Configure Your Gemini API Key**

### **Method 1: Environment Variables (Recommended)**

1. **Get your API key:**
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the generated key (starts with `AIza...`)

2. **Add to .env file:**
   - Open `supplychain/.env` file
   - Replace `YOUR_ACTUAL_GEMINI_API_KEY_HERE` with your real API key
   - Save the file

3. **Restart the app:**
   ```bash
   # Stop the server (Ctrl+C)
   # Then restart
   npm start
   ```

### **Method 2: In-App Configuration**

1. **Go to AI Agents tab**
2. **Click "🧠 Configure Gemini AI"**
3. **Enter your API key in the form**
4. **Click "Test Connection" to verify**
5. **Click "Save Configuration"**

### **Method 3: Direct Code Configuration**

For development/testing, you can temporarily add the key directly in the code:

```javascript
// In src/utils/aiAgentManager.js, update the autoConfigureLLM method:
autoConfigureLLM() {
  const apiKey = 'YOUR_API_KEY_HERE'; // Replace with your actual key
  this.configureLLM(apiKey, 'gemini-2.0-flash-exp');
  return true;
}
```

## 🚀 **Getting Your Free Gemini API Key**

### Step-by-Step:

1. **Visit Google AI Studio:**
   - Go to: https://makersuite.google.com/app/apikey
   - Sign in with your Google account

2. **Create API Key:**
   - Click "Create API Key" button
   - Choose "Create API key in new project" (recommended)
   - Copy the generated key

3. **API Key Format:**
   - Should start with `AIza`
   - Example: `AIzaSyDqrsEPrF2phJUVpObfLS3bafAqQbcs9cs`

## ✅ **Verification**

### How to know it's working:

1. **Agent Status:** Look for "🧠 Gemini AI Active" in the agent card
2. **Intelligent Responses:** Tickets will get contextual, detailed resolutions
3. **Configuration UI:** Shows "✅ Active" status
4. **Console Logs:** Check browser console for "Gemini LLM configured: Enabled"

### Without API Key:
- Shows "⚠️ Template Mode" 
- Uses pre-defined response templates
- Still fully functional, just not AI-powered

## 🔒 **Security Best Practices**

### ✅ **Do:**
- Keep your API key private
- Use environment variables
- Add `.env` to `.gitignore`
- Regenerate key if compromised

### ❌ **Don't:**
- Commit API keys to version control
- Share keys in screenshots/demos
- Use production keys in development
- Hardcode keys in source code

## 🛠️ **Troubleshooting**

### Common Issues:

1. **"API key not working"**
   - Verify key is correct (starts with `AIza`)
   - Check for extra spaces or characters
   - Ensure API key has proper permissions

2. **"Still in template mode"**
   - Restart development server after adding key
   - Check browser console for error messages
   - Verify `.env` file is in correct location

3. **"Connection failed"**
   - Check internet connection
   - Verify API key hasn't been revoked
   - Try different Gemini model

### Debug Steps:

1. **Check Environment Variable:**
   ```javascript
   console.log('API Key:', process.env.REACT_APP_GEMINI_API_KEY);
   ```

2. **Test API Key:**
   - Use the "Test Connection" button in configuration
   - Check browser network tab for API calls

3. **Console Logs:**
   - Look for Gemini configuration messages
   - Check for any error messages

## 📊 **API Usage & Limits**

### Free Tier:
- **Rate Limit:** 15 requests per minute
- **Daily Limit:** 1,500 requests per day
- **Perfect for:** Development and testing

### For Production:
- Consider upgrading to paid tier
- Implement rate limiting in your app
- Add error handling for quota exceeded

## 🎯 **What Changes With API Key**

### **With Gemini AI:**
- ✅ Intelligent, context-aware responses
- ✅ Dynamic resolution strategies
- ✅ Personalized recommendations
- ✅ Natural language processing

### **Without API Key (Template Mode):**
- ✅ Pre-defined response templates
- ✅ Category-based solutions
- ✅ Full ticket workflow
- ✅ All other features work normally

Both modes provide a complete ticket management experience!