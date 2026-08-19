import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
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

  // Connect to Redux store
  const { formData, messages, isProcessing, error } = useSelector(
    (state) => state.complaint
  );

  const [inputPrompt, setInputPrompt] = useState('');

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
      alert('Please wait until the AI Copilot populates the form before committing.');
      return;
    }

    try {
      const result = await dispatch(commitComplaint(formData)).unwrap();
      alert(result?.message || 'Complaint successfully committed to QMS Ledger!');
    } catch (err) {
      console.error('Commit error:', err);
      alert(`Commit error: ${typeof err === 'string' ? err : err?.message || 'Failed to commit'}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 p-4 md:p-6 font-sans">
      {error && (
        <div className="max-w-[1440px] mx-auto mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-300">
          <strong>API Error:</strong> {error}
        </div>
      )}

      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Form & AI Quality Intelligence Panel */}
        <div className="lg:col-span-7">
          <ComplaintForm
            formData={formData}
            onChange={handleFieldChange}
            onReset={() => dispatch(resetComplaintState())}
            onSubmit={handleCommitToLedger}
            isProcessing={isProcessing}
          />
        </div>

        {/* Right 5 Columns: AI Copilot Chat & Document Ingestion */}
        <div className="lg:col-span-5 sticky top-6">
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
    </div>
  );
}