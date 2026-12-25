import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  processChatPrompt,
  processDocumentUpload,
  commitComplaint,
  updateFormField,
  resetComplaintState,
} from '../store/complaintSlice';
import ComplaintForm from '../components/complaint/ComplaintForm';
import AIAssistantCopilot from '../components/assistant/AIAssistantCopilot';

export default function ComplaintIntakePage() {
  const dispatch = useDispatch();

  const { formData, messages, isProcessing, error } = useSelector(
    (state) => state.complaint
  );

  const [inputPrompt, setInputPrompt] = useState('');
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: string }

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  // 1. Dispatch prompt to FastAPI backend
  const handleSendMessage = (text) => {
    if (!text.trim() || isProcessing) return;
    dispatch(processChatPrompt({ prompt: text, currentData: formData }));
    setInputPrompt('');
  };

  // 2. Dispatch file upload to FastAPI backend
  const handleFileUpload = (file) => {
    if (!file || isProcessing) return;
    dispatch(processDocumentUpload({ file, currentData: formData }));
  };

  // 3. Handle manual input edits
  const handleFieldChange = (field, value) => {
    dispatch(updateFormField({ field, value }));
  };

  // 4. Dispatch commit to MySQL database
  const handleCommitToLedger = async () => {
    if (!formData.productName && !formData.batchNumber) {
      showToast('error', 'Please wait until the AI Copilot populates the form before committing.');
      return;
    }

    try {
      const result = await dispatch(commitComplaint(formData)).unwrap();
      showToast('success', result?.message || 'Complaint successfully committed to QMS Ledger!');
    } catch (err) {
      console.error('Commit error:', err);
      showToast(
        'error',
        `Commit error: ${typeof err === 'string' ? err : err?.message || 'Failed to commit'}`
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* ── Top Workspace Navigation Bar ── */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-slate-900">
                  AIVOA QMS
                </span>
                <span className="hidden sm:inline-block text-slate-300">/</span>
                <span className="hidden sm:inline-block text-xs font-medium text-slate-500">
                  Customer Complaint Intake
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200/80">
              ICH Q9 &amp; Q10 Aligned
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                isProcessing
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isProcessing ? 'bg-indigo-600 animate-ping' : 'bg-emerald-500'
                }`}
              />
              {isProcessing ? 'AI Extracting...' : 'Copilot Ready'}
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Content Grid ── */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-4">
        {/* API Error Banner */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2.5 shadow-sm">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong>API Error:</strong> {error}
            </span>
          </div>
        )}

        {/* Toast Notification Banner */}
        {toast && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 shadow-sm transition-all ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2.5 font-medium">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="p-1 rounded-md hover:bg-black/5 transition"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Columns: Form & AI Quality Intelligence Panel */}
          <div className="lg:col-span-7">
            <ComplaintForm
              formData={formData}
              onChange={handleFieldChange}
              onReset={() => {
                dispatch(resetComplaintState());
                setToast(null);
              }}
              onSubmit={handleCommitToLedger}
              isProcessing={isProcessing}
            />
          </div>

          {/* Right 5 Columns: Sticky AI Copilot Chat & Document Ingestion */}
          <div className="lg:col-span-5 lg:sticky lg:top-[4.75rem]">
            <AIAssistantCopilot
              messages={messages}
              inputPrompt={inputPrompt}
              onInputChange={setInputPrompt}
              onSendMessage={handleSendMessage}
              onFileUpload={handleFileUpload}
              isProcessing={isProcessing}
            />
          </div>
        </div>
      </main>
    </div>
  );
}