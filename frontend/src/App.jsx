import { useState, useEffect, useRef } from "react";
import axios from "axios";
import ReactMarkdown from 'react-markdown';
import { 
  Send, 
  Plus, 
  MessageSquare, 
  Image as ImageIcon, 
  FileText, 
  Trash2, 
  Paperclip,
  Loader2,
  Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import "./App.css";

const API_BASE = "http://localhost:3000";

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [document, setDocument] = useState(null);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(Date.now().toString());
  const [sessions, setSessions] = useState([]);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat, loading]);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await axios.get(`${API_BASE}/sessions`);
      setSessions(res.data);
    } catch (e) { console.error(e); }
  };

  const sendMessage = async () => {
    if (!message.trim() && !document && !image) return;

    const userMessage = { 
      role: "user", 
      text: message, 
      hasImage: !!image,
      hasDoc: !!document,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setChat((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    const formData = new FormData();
    formData.append("message", message);
    formData.append("chatId", chatId);

    if (document) formData.append("document", document);
    if (image) formData.append("image", image);

    try {
      const res = await axios.post(`${API_BASE}/chat`, formData);
      
      setChat((prev) => [
        ...prev,
        { 
          role: "bot", 
          text: res.data.response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
      ]);
      
      setDocument(null);
      setImage(null);
      fetchSessions();

    } catch (error) {
      console.error(error);
      setChat((prev) => [...prev, { role: "bot", text: "Error: " + error.message }]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setChatId(Date.now().toString());
    setChat([]);
    setDocument(null);
    setImage(null);
  };

  const resetAll = async () => {
    if(window.confirm("Clear all chat sessions?")) {
      await axios.post(`${API_BASE}/reset`);
      startNewChat();
      fetchSessions();
    }
  };

  return (
    <div className="sidebar-layout" style={{ display: 'flex', width: '100%' }}>
      {/* Sidebar */}
      <aside className="sidebar">
        <h2><Cpu size={24} /> Gemini AI</h2>
        
        <button className="new-chat-btn" onClick={startNewChat}>
          <Plus size={18} /> New Chat
        </button>

        <div className="chat-history">
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px', padding: '0 10px' }}>RECENT CHATS</p>
          {sessions.map((id) => (
            <div 
              key={id} 
              className={`history-item ${id === chatId ? 'active' : ''}`}
              onClick={() => setChatId(id)}
            >
              <MessageSquare size={14} /> 
              <span>Session {id.slice(-4)}</span>
            </div>
          ))}
        </div>

        <button className="reset-btn" onClick={resetAll} style={{ 
          marginTop: 'auto', 
          background: 'transparent', 
          border: '1px solid #ef4444', 
          color: '#ef4444',
          padding: '10px',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          justifyContent: 'center'
        }}>
          <Trash2 size={16} /> Reset Memory
        </button>
      </aside>

      {/* Main Chat Area */}
      <main className="main-chat">
        <header className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'var(--primary)', padding: '8px', borderRadius: '10px' }}>
              <Cpu size={20} color="white" />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Gemini 1.5 Flash</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Online • Multi-modal support</p>
            </div>
          </div>
        </header>

        <div className="messages-container">
          <AnimatePresence>
            {chat.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="welcome-screen"
                style={{ textAlign: 'center', marginTop: '100px', opacity: 0.5 }}
              >
                <Cpu size={64} style={{ marginBottom: '20px', color: 'var(--primary)' }} />
                <h2>How can I help you today?</h2>
                <p>Upload a PDF or Image to start analyzing</p>
              </motion.div>
            )}
            
            {chat.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`message-wrapper ${msg.role}`}
              >
                <div className="message-info">
                  {msg.role === 'user' ? 'You' : 'Gemini'} • {msg.timestamp}
                </div>
                <div className="message-bubble">
                  {msg.hasImage && <div className="file-badge"><ImageIcon size={12} /> Image attached</div>}
                  {msg.hasDoc && <div className="file-badge"><FileText size={12} /> Document attached</div>}
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {loading && (
            <div className="message-wrapper bot">
              <div className="message-bubble loading">
                <Loader2 size={18} className="animate-spin" />
                <span>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="input-container">
          <div className="input-box-wrapper">
            {(image || document) && (
              <div className="preview-area">
                {image && (
                  <div className="preview-chip">
                    <ImageIcon size={14} /> 
                    <span>{image.name.slice(0, 15)}...</span>
                    <button onClick={() => setImage(null)}><Plus size={14} style={{ transform: 'rotate(45deg)' }} /></button>
                  </div>
                )}
                {document && (
                  <div className="preview-chip">
                    <FileText size={14} /> 
                    <span>{document.name.slice(0, 15)}...</span>
                    <button onClick={() => setDocument(null)}><Plus size={14} style={{ transform: 'rotate(45deg)' }} /></button>
                  </div>
                )}
              </div>
            )}
            
            <div className="input-row">
              <div className="action-buttons">
                <input 
                  type="file" 
                  hidden 
                  ref={imageInputRef} 
                  accept="image/*" 
                  onChange={(e) => setImage(e.target.files[0])} 
                />
                <button className="icon-btn" onClick={() => imageInputRef.current.click()} title="Upload Image">
                  <ImageIcon size={20} />
                </button>
                
                <input 
                  type="file" 
                  hidden 
                  ref={fileInputRef} 
                  accept=".pdf,.txt" 
                  onChange={(e) => setDocument(e.target.files[0])} 
                />
                <button className="icon-btn" onClick={() => fileInputRef.current.click()} title="Upload Document">
                  <FileText size={20} />
                </button>
              </div>

              <textarea
                placeholder="Message Gemini..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />

              <button 
                className="send-btn" 
                onClick={sendMessage}
                disabled={loading || (!message.trim() && !image && !document)}
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
              </button>
            </div>
          </div>
          <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '10px' }}>
            Gemini can make mistakes. Check important info.
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;