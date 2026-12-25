import React, { useRef, useState, useEffect } from 'react';
import { Paperclip, SendHorizontal, Bot, UploadCloud, Sparkles } from 'lucide-react';
import ChatMessage from './ChatMessage';

const SAMPLE_PROMPT =
  'Received email complaint from MedLife Pharmacy regarding Amoxicillin 500mg Capsules (Batch AMX-2026-04B, Mfg: 01/2026, Exp: 01/2028). 12 blister packs had broken foil seals.';

export default function AIAssistantCopilot({
  messages,
  inputPrompt,
  onInputChange,
  onSendMessage,
  onFileUpload,
  isProcessing,
}) {
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isProcessing) return;
    onSendMessage(inputPrompt);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isProcessing) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative bg-white rounded-2xl border shadow-sm flex flex-col h-[620px] lg:h-[calc(100vh-6.25rem)] overflow-hidden transition-colors ${
        isDragging ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200/90'
      }`}
    >
      {/* Drag-and-drop overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-20 bg-indigo-50/90 backdrop-blur-xs flex flex-col items-center justify-center gap-2 p-6 text-center border-2 border-dashed border-indigo-400 rounded-2xl">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <UploadCloud className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-indigo-900">Drop complaint document</p>
          <p className="text-xs text-indigo-600">Supports PDF, DOCX, or TXT files</p>
        </div>
      )}

      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40 border-b border-slate-200/80 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 leading-tight">AIVOA Copilot</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Drop complaint files or paste text below
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Online
        </span>
      </div>

      {/* Chat Transcript */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5 bg-slate-50/40">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {messages.length <= 1 && !isProcessing && (
          <div className="pt-2 space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Quick Actions
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onInputChange(SAMPLE_PROMPT)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition shadow-2xs cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-indigo-500" />
                Load sample complaint
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition shadow-2xs cursor-pointer"
              >
                <UploadCloud className="w-3 h-3 text-indigo-500" />
                Upload PDF / DOCX
              </button>
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="flex items-center gap-2.5 text-xs text-indigo-700 bg-indigo-50/80 p-3 rounded-xl border border-indigo-200/80">
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping shrink-0" />
            <span className="font-medium">
              LangGraph Agent analyzing and updating QMS fields...
            </span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input / Upload Form */}
      <form
        onSubmit={handleSubmit}
        className="p-4 bg-white border-t border-slate-200/80 shrink-0"
      >
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 p-1.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition">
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
            disabled={isProcessing}
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition disabled:opacity-40 cursor-pointer"
            title="Attach Complaint Document (PDF, DOCX, TXT)"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Type a message or paste a complaint..."
            className="w-full text-xs px-1.5 py-1.5 bg-transparent focus:outline-none text-slate-800 placeholder:text-slate-400"
          />

          <button
            type="submit"
            disabled={!inputPrompt.trim() || isProcessing}
            className="p-2 bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg hover:bg-indigo-700 transition flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
            title="Send message"
          >
            <SendHorizontal className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest mt-2.5 font-semibold">
          Powered by LangGraph
        </p>
      </form>
    </div>
  );
}
