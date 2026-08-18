import React from 'react';
import { Bot } from 'lucide-react';

export default function AssistantMessageBox({ message }) {
  return (
    <div className="space-y-2">
      <h3 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">AI Assistant</h3>
      <div className="flex items-start gap-3 p-3.5 rounded-lg border border-blue-100 bg-blue-50/50">
        <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 text-white shadow-sm mt-0.5">
          <Bot className="w-3.5 h-3.5" />
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{message}</p>
      </div>
    </div>
  );
}