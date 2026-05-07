# Gemini Multi-Modal Chatbot

A premium, web-based chatbot built with React, Node.js, and Google's Gemini 1.5 Flash API. Supports text, image analysis, and document Q&A.

## Features
- **Multimodal Chat**: Converse with text, images (PNG/JPG), and documents (PDF/TXT).
- **Session Management**: Maintain multiple chat sessions in memory.
- **Premium UI**: Modern dark theme with glassmorphism, smooth animations, and Lucide icons.
- **Markdown Support**: Bot responses are rendered with full Markdown support.
- **Context Persistence**: Bot remembers uploaded documents and previous messages within a session.

## Prerequisites
- Node.js (v18 or higher recommended)
- A Google Gemini API Key ([Get one here](https://aistudio.google.com/app/apikey))

## Installation

### 1. Backend Setup
```bash
cd project/gemini-chatbot/backend
npm install
```

Create an `api.env` file in the `backend` directory:
```env
GEMINI_API_KEY=your_actual_api_key_here
PORT=3000
```

### 2. Frontend Setup
```bash
cd project/gemini-chatbot/frontend
npm install
```

## Running the Application

### Start Backend
```bash
cd project/gemini-chatbot/backend
npm start
```

### Start Frontend
```bash
cd project/gemini-chatbot/frontend
npm run dev
```
The frontend will be available at `http://localhost:5173`.

## Usage
1. **Chat**: Type a message and hit Enter or click Send.
2. **Upload Image**: Click the image icon to select a PNG/JPG. Ask Gemini about the image.
3. **Upload Document**: Click the document icon to select a PDF/TXT. Ask for a summary or specific details.
4. **New Chat**: Click "New Chat" in the sidebar to start a fresh session with no context.
5. **Switch Sessions**: Click on previous sessions in the sidebar to switch context.

## Deliverables
- [x] Backend (Node.js/Express)
- [x] Frontend (React/Vite)
- [x] README.md with setup instructions
- [x] Premium Aesthetics & UX
