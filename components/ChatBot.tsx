import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import type { ChatMessage } from '../types';
import LoadingSpinner from './common/LoadingSpinner';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const ChatBot: React.FC = () => {
    const [chatSession, setChatSession] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const initChat = () => {
            try {
                const newChat = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: {
                        systemInstruction: 'You are a friendly and knowledgeable assistant for the Bible Connect app. You are an expert in the Bible, theology, and biblical history. Answer questions accurately and respectfully. You can refer to Adventist Doctrine when relevant. Keep your answers concise but informative.',
                    },
                });
                setChatSession(newChat);
                setMessages([
                    {
                        role: 'model',
                        parts: [{ text: "Hello! I am your AI assistant for Bible Connect. How can I help you explore the scriptures today?" }]
                    }
                ]);
            } catch (err) {
                 setError(err instanceof Error ? err.message : 'Failed to initialize chat session.');
            }
        };
        initChat();
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || !chatSession || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', parts: [{ text: userInput }] };
        setMessages(prev => [...prev, userMessage]);
        setUserInput('');
        setIsLoading(true);
        setError(null);

        try {
            const response = await chatSession.sendMessage({ message: userInput });
            const text = response.text;
            if (!text) {
                throw new Error("The model returned an empty response, it might have been blocked due to safety settings.");
            }
            const modelMessage: ChatMessage = { role: 'model', parts: [{ text }] };
            setMessages(prev => [...prev, modelMessage]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred while getting a response.');
            const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "I'm sorry, I encountered an error. Please try again." }] };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="p-4 sm:p-6 bg-white rounded-2xl shadow-lg w-full max-w-4xl mx-auto flex flex-col h-[80vh]">
            <h2 className="text-3xl font-bold text-slate-800 mb-4 flex-shrink-0">Chat with an AI Guide</h2>
            <div className="flex-grow overflow-y-auto pr-4 space-y-4 mb-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">AI</div>}
                        <div className={`max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'}`}>
                           <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start gap-2">
                         <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">AI</div>
                         <div className="p-3 bg-slate-100 rounded-2xl rounded-bl-none">
                            <LoadingSpinner text="Thinking..." />
                         </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            
             {error && (
                <div className="mb-2 text-center p-2 bg-red-50 rounded-lg text-red-600 font-medium">
                    {error}
                </div>
            )}

            <form onSubmit={handleSendMessage} className="flex-shrink-0 flex gap-2">
                <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Ask a question..."
                    className="flex-grow p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    disabled={!chatSession || isLoading}
                />
                <button
                    type="submit"
                    disabled={!chatSession || isLoading || !userInput.trim()}
                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 disabled:bg-slate-400 transition-colors"
                >
                    Send
                </button>
            </form>
        </div>
    );
};

export default ChatBot;