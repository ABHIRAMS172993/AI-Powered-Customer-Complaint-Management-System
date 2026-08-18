import React, { useRef } from 'react';
import { Paperclip, Check, Bot } from 'lucide-react';
import ChatMessage from './ChatMessage';

export default function AIAssistantCopilot({
  messages,
  inputPrompt,
  onInputChange,
  onSendMessage,
  onFileUpload,
  isProcessing,
}) {
  const fileInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isProcessing) return;
    onSendMessage(inputPrompt);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col h-full min-h-[640px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">AIVOA Copilot</h2>
          </div>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5">
            Drop complaint files or paste text below.
          </p>
        </div>
        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
      </div>

      {/* Chat Transcript */}
      <div className="flex-1 space-y-4 overflow-y-auto pr-1 pb-4">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        {isProcessing && (
          <div className="flex items-center gap-2 text-xs text-indigo-600 bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping"></span>
            LangGraph Agent analyzing and updating QMS fields...
          </div>
        )}
      </div>

      {/* Input / Upload Form */}
      <form onSubmit={handleSubmit} className="pt-2">
        <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1.5 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-600 shadow-sm transition">
          {/* File Upload Trigger */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files[0]) {
                onFileUpload(e.target.files[0]);
                e.target.value = '';
              }
            }}
            accept=".pdf,.docx,.txt"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition"
            title="Attach Complaint Document"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Prompt Input */}
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Type a message or paste a complaint..."
            className="w-full text-xs px-2 py-1 bg-transparent focus:outline-none text-slate-700 placeholder:text-slate-400"
          />

          {/* Send / Execute Button */}
          <button
            type="submit"
            disabled={!inputPrompt.trim() || isProcessing}
            className="p-2 bg-[#4f46e5] disabled:bg-slate-300 text-white rounded-md hover:bg-indigo-700 transition flex items-center justify-center"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest mt-3 font-semibold">
          Powered by LangGraph
        </p>
      </form>
    </div>
  );
}