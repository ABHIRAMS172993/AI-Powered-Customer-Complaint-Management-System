import React from 'react';
import { Zap, Check, Bot, User, FileText } from 'lucide-react';

export default function ChatMessage({ message }) {
  const isUser = message.sender === 'user';

  return (
    <div className={`flex gap-3 items-start ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar Icon */}
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs shadow-sm ${
          isUser
            ? 'bg-slate-200 text-slate-700'
            : message.type === 'initial'
            ? 'bg-indigo-50 text-indigo-600 border border-indigo-100'
            : 'bg-indigo-100 text-indigo-700'
        }`}
      >
        {isUser ? (
          <User className="w-4 h-4" />
        ) : message.type === 'initial' ? (
          <Zap className="w-3.5 h-3.5 text-indigo-500" />
        ) : (
          <Check className="w-3.5 h-3.5 text-indigo-600" />
        )}
      </div>

      {/* Message Body */}
      <div className="max-w-[85%] space-y-1.5">
        {message.file && (
          <div className="inline-flex items-center gap-2.5 p-2 px-3 rounded-lg border border-slate-200 bg-white shadow-sm text-xs text-slate-700 font-medium">
            <div className="p-1.5 bg-rose-50 text-rose-500 rounded">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 leading-tight">{message.file.name}</p>
              <span className="text-[10px] text-slate-400">PDF Document</span>
            </div>
          </div>
        )}

        {message.text && (
          <div
            className={`p-3 rounded-xl text-xs leading-relaxed ${
              isUser
                ? 'bg-[#4f46e5] text-white rounded-tr-none'
                : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}