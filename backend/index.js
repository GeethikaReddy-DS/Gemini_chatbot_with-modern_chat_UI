const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: 'api.env' });

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });
const PORT = process.env.PORT || 3000;

// Initialize Gemini
const apiKey = (process.env.GEMINI_API_KEY || '').trim();
console.log('Using API Key starting with:', apiKey.substring(0, 5) + '...');
const genAI = new GoogleGenerativeAI(apiKey);

// In-memory session store
// sessions = { [chatId]: { history: [], documentText: '', images: [] } }
let sessions = {};

// Helper to get or create session
const getSession = (chatId) => {
  if (!sessions[chatId]) {
    sessions[chatId] = {
      history: [],
      documentText: '',
      images: []
    };
  }
  return sessions[chatId];
};

// =========================
// CHAT ENDPOINT
// =========================
app.post('/chat', upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'document', maxCount: 1 }
]), async (req, res) => {
  console.log('Incoming chat request:', req.body.message, 'ChatId:', req.body.chatId);
  try {
    const { message, chatId } = req.body;
    const currentChatId = chatId || 'default';
    const session = getSession(currentChatId);

    let imagePart = null;
    let extractedText = '';

    // Handle Image Upload
    if (req.files && req.files['image']) {
      console.log('Processing image upload...');
      const file = req.files['image'][0];
      imagePart = {
        inlineData: {
          data: file.buffer.toString('base64'),
          mimeType: file.mimetype
        }
      };
      session.images.push(imagePart); // Store in session context
    }

    // Handle Document Upload
    if (req.files && req.files['document']) {
      const file = req.files['document'][0];
      if (file.mimetype === 'application/pdf') {
        const data = await pdfParse(file.buffer);
        extractedText = data.text;
      } else {
        extractedText = file.buffer.toString('utf8');
      }
      session.documentText += `\n[Uploaded Document Content]:\n${extractedText}\n`;
    }

    // Prepare Model
    // Use gemini-flash-latest for confirmed availability
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-flash-latest',
      systemInstruction: `You are a helpful AI assistant. 
      Context from uploaded documents: ${session.documentText || 'None'}.
      Answer based on the context and previous conversation history.`
    });

    console.log('Starting chat with history length:', session.history.length);
    const chat = model.startChat({
      history: session.history,
      generationConfig: { maxOutputTokens: 2000 },
    });

    const promptParts = [message || "Please analyze the uploaded files."];
    if (imagePart) promptParts.push(imagePart);
    
    console.log('Sending message to Gemini...');
    const result = await chat.sendMessage(promptParts);
    const responseText = result.response.text();
    console.log('Gemini response received.');

    // Update History
    session.history.push({ role: 'user', parts: [{ text: message }] });
    if (imagePart) session.history[session.history.length - 1].parts.push(imagePart);
    
    session.history.push({ role: 'model', parts: [{ text: responseText }] });

    res.json({
      response: responseText,
      chatId: currentChatId
    });

  } catch (error) {
    console.error('Chat Error:', error);
    res.status(500).json({ error: 'Chat failed: ' + error.message });
  }
});

// =========================
// RESET ENDPOINT
// =========================
app.post('/reset', (req, res) => {
  const { chatId } = req.body;
  if (chatId) {
    delete sessions[chatId];
  } else {
    sessions = {};
  }
  res.json({ message: 'Chat reset successful' });
});

// =========================
// SESSIONS LIST (Bonus)
// =========================
app.get('/sessions', (req, res) => {
  res.json(Object.keys(sessions));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});