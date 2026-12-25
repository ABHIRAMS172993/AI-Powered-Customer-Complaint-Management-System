import React from 'react';
import { Sparkles, Check, User, FileText } from 'lucide-react';

export default function ChatMessage({ message }) {
  const isUser = message.sender === 'user';

  return (
    <div className={`flex gap-2.5 items-start ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar Icon */}
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs shadow-2xs ${
          isUser
            ? 'bg-slate-800 text-white'
            : message.type === 'initial'
            ? 'bg-indigo-100 text-indigo-600 border border-indigo-200'
            : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
        }`}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5" />
        ) : message.type === 'initial' ? (
          <Sparkles className="w-3.5 h-3.5" />
        ) : (
          <Check className="w-3.5 h-3.5" />
        )}
      </div>

      {/* Message Body */}
      <div className={`max-w-[85%] space-y-1.5 ${isUser ? 'items-end flex flex-col' : ''}`}>
        {message.file && (
          <div className="inline-flex items-center gap-2.5 p-2 px-3 rounded-xl border border-slate-200 bg-white shadow-2xs text-xs text-slate-700 font-medium">
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg border border-rose-100">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 leading-tight">{message.file.name}</p>
              <span className="text-[10px] text-slate-400">Attached Document</span>
            </div>
          </div>
        )}

        {message.text && (
          <div
            className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
              isUser
                ? 'bg-indigo-600 text-white rounded-tr-xs shadow-xs'
                : 'bg-white border border-slate-200/90 text-slate-700 rounded-tl-xs shadow-2xs'
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
