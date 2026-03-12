import React, { useState, useRef, useEffect } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaRobot } from 'react-icons/fa';
import './Chatbot.css';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: "Hi 👋 Welcome to RD Serenity Hotel! How can I help you today?",
            sender: 'bot',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const sessionIdRef = useRef(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = {
            id: messages.length + 1,
            text: input,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        try {
            // Updated endpoint to use the correct backend URL
            const response = await fetch('http://localhost:5000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: userMessage.text,
                    session_id: sessionIdRef.current
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Server error: ${response.status}`);
            }

            const data = await response.json();

            // Simulate natural delay for better UX
            await new Promise(resolve => setTimeout(resolve, 600));

            const botResponse = {
                id: messages.length + 2,
                text: data.reply || "I'm having trouble connecting right now. Please try again later.",
                sender: 'bot',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                intent: data.intent,
                sentiment: data.sentiment
            };

            setMessages(prev => [...prev, botResponse]);
        } catch (error) {
            console.error('Chatbot error:', error);
            let errorMessage = "I'm sorry, I'm currently offline. Please contact the reception for assistance.";

            if (error.message.includes('500')) {
                errorMessage = "I'm having some internal trouble. Please try again in a moment.";
            } else if (error.message.includes('404')) {
                errorMessage = "My connection seems to be lost. Please try restarting the server.";
            }

            const errorResponse = {
                id: messages.length + 2,
                text: errorMessage,
                sender: 'bot',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, errorResponse]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="chatbot-container">
            <div className={`chatbot-window ${isOpen ? 'visible' : ''}`}>
                <div className="chatbot-header">
                    <div className="bot-avatar">
                        <FaRobot />
                    </div>
                    <div className="header-info">
                        <h3>Concierge AI</h3>
                        <p><span className="status-dot"></span> Online</p>
                    </div>
                    <button className="close-chat-btn" onClick={() => setIsOpen(false)}>
                        <FaTimes />
                    </button>
                </div>

                <div className="chatbot-messages">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`message ${msg.sender}`}>
                            <div className="message-content">
                                {msg.text.split('\n').map((line, i) => (
                                    <div key={i} dangerouslySetInnerHTML={{
                                        __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                    }} />
                                ))}
                            </div>
                            <span className="message-time">{msg.timestamp}</span>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="typing-indicator">
                            <span className="typing-dot"></span>
                            <span className="typing-dot"></span>
                            <span className="typing-dot"></span>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form className="chatbot-input-area" onSubmit={handleSend}>
                    <input
                        type="text"
                        className="chatbot-input"
                        placeholder="Type your message..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isTyping}
                    />
                    <button
                        type="submit"
                        className="send-btn"
                        disabled={!input.trim() || isTyping}
                    >
                        <FaPaperPlane />
                    </button>
                </form>
            </div>

            <button
                className={`chatbot-toggle ${isOpen ? 'open' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle Chat"
            >
                {isOpen ? <FaTimes /> : <FaComments />}
            </button>
        </div>
    );
};

export default Chatbot;
