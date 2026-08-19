import React from 'react';
import { useSelector } from 'react-redux';

export default function ComplaintForm({
  formData,
  onReset,
  onSubmit,
  isProcessing,
}) {
  // Read downloadUrl directly from Redux!
  const { downloadUrl } = useSelector((state) => state.complaint);

  const getSeverityBadgeClass = (sev) => {
    switch (sev?.toLowerCase()) {
      case 'critical':
        return 'bg-rose-50 text-rose-700 border-rose-200 ring-1 ring-rose-100';
      case 'minor':
        return 'bg-sky-50 text-sky-700 border-sky-200 ring-1 ring-sky-100';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-100';
    }
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-6 shadow-sm hover:shadow-md transition-shadow">
      
      {/* ── Top Header & Action Controls ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Complaint Intake Dossier</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
              AI Automated
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Pharma Quality Assurance & Technical Intake Ledger (Read-Only Form)
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 items-center w-full sm:w-auto">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 sm:flex-none px-3.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-200 transition shadow-sm"
          >
            Clear Form
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isProcessing || !formData.productName}
            className="flex-1 sm:flex-none px-4 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl shadow-sm transition duration-200"
          >
            Commit to Ledger
          </button>

          {/* ── Direct PDF Download Button from Redux ── */}
          {downloadUrl && (
            <a
              href={downloadUrl}
              target="_blank"
              rel="noreferrer"
              download
              className="flex-1 sm:flex-none px-4 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition flex items-center justify-center gap-1.5 animate-bounce"
            >
              <span>📥</span> Download PDF Dossier
            </a>
          )}
        </div>
      </div>

      {/* ── Recurrence / Quality Alert Banner ── */}
      {formData.duplicateAlert && (
        <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-amber-800 text-xs flex items-center gap-3 shadow-sm animate-pulse">
          <span className="text-base shrink-0">⚠️</span>
          <span className="leading-snug font-medium">{formData.duplicateAlert}</span>
        </div>
      )}

      {/* ── AI Intelligence Metrics KPI Bar ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Completeness Card */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-medium text-slate-600">Intake Completeness</span>
            <span className="text-xs font-bold text-emerald-600 font-mono">
              {formData.completenessScore || 0}%
            </span>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-700"
              style={{ width: `${formData.completenessScore || 0}%` }}
            />
          </div>
          {formData.missingFields?.length > 0 && (
            <p className="text-[10px] text-amber-700/90 truncate font-mono">
              Missing: {formData.missingFields.join(', ')}
            </p>
          )}
        </div>

        {/* Severity Classification Card */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-1.5">
          <span className="text-[11px] font-medium text-slate-600">ICH Q9 Severity</span>
          <div>
            <span
              className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-md border shadow-sm ${getSeverityBadgeClass(
                formData.severity
              )}`}
            >
              {formData.severity || 'Pending AI Assessment'}
            </span>
          </div>
        </div>

        {/* Originating Unit Card */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] font-medium text-slate-600">Originating Site</span>
          <p className="text-xs font-semibold text-slate-800 truncate">
            {formData.originatingSiteBlock || 'Packaging Line 1'}
          </p>
        </div>
      </div>

      {/* ── Executive Summary Widget ── */}
      {formData.executiveSummary && (
        <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-indigo-800 font-semibold text-xs uppercase tracking-wider">
            <span>📋</span> Executive QA Summary
          </div>
          <p className="text-xs text-slate-700 leading-relaxed italic">
            "{formData.executiveSummary}"
          </p>
        </div>
      )}

      {/* ── Root Cause & CAPA Intelligence Section ── */}
      {(formData.potentialRootCauses?.length > 0 || formData.capaRecommendations?.length > 0) && (
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <span>🧬</span> Root Cause & CAPA Intelligence
            </h3>
            <span className="text-[10px] text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded font-medium border border-indigo-200">
              ICH Q10
            </span>
          </div>

          {/* Root Causes */}
          {formData.potentialRootCauses?.length > 0 && (
            <div className="space-y-1">
              <span className="text-[11px] font-medium text-slate-600">Hypothesized Failure Modes (5-Whys):</span>
              <ul className="list-disc list-inside text-xs text-slate-700 space-y-0.5">
                {formData.potentialRootCauses.map((cause, idx) => (
                  <li key={idx} className="leading-snug">{cause}</li>
                ))}
              </ul>
            </div>
          )}

          {/* CAPA Recommendations Matrix */}
          {formData.capaRecommendations?.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-medium text-slate-600">Proposed CAPA Matrix:</span>
              <div className="space-y-1.5">
                {formData.capaRecommendations.map((capa, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-white rounded-lg border border-slate-200 flex justify-between items-center text-xs shadow-xs"
                  >
                    <span className="text-slate-800">
                      <strong className={capa.action_type === 'Corrective' ? 'text-amber-700' : 'text-indigo-700'}>
                        [{capa.action_type}]
                      </strong>{' '}
                      {capa.action}
                    </span>
                    <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 shrink-0 ml-2">
                      {capa.target_timeline}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Section 1: Origin & Customer Details ── */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            1. Origin & Customer Details
          </span>
          <span className="text-[10px] text-slate-400 font-normal">(Auto-filled by AI)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-[11px] font-medium text-slate-600">Complaint Source</label>
            <input
              type="text"
              readOnly
              value={formData.complaintSource || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Customer Name</label>
            <input
              type="text"
              readOnly
              value={formData.customerName || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
        </div>
      </div>

      {/* ── Section 2: Product & Batch Identification ── */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            2. Product & Batch Identification
          </span>
          <span className="text-[10px] text-slate-400 font-normal">(Auto-filled by AI)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-[11px] font-medium text-slate-600">Product Name</label>
            <input
              type="text"
              readOnly
              value={formData.productName || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Product Strength / Grade</label>
            <input
              type="text"
              readOnly
              value={formData.productStrength || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Batch / Lot Number</label>
            <input
              type="text"
              readOnly
              value={formData.batchNumber || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Affected Quantity</label>
            <input
              type="text"
              readOnly
              value={formData.affectedQuantity || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Manufacturing Date</label>
            <input
              type="text"
              readOnly
              value={formData.manufacturingDate || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Expiry Date</label>
            <input
              type="text"
              readOnly
              value={formData.expiryDate || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
        </div>
      </div>

      {/* ── Section 3: Defect Analysis & Containment ── */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            3. Defect Analysis & Quality Assessment
          </span>
          <span className="text-[10px] text-slate-400 font-normal">(Auto-filled by AI)</span>
        </div>
        <div className="space-y-3.5">
          <div>
            <label className="text-[11px] font-medium text-slate-600">Complaint Category</label>
            <input
              type="text"
              readOnly
              value={formData.complaintCategory || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Complaint Description</label>
            <textarea
              rows={2}
              readOnly
              value={formData.complaintDescription || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none resize-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Initial Risk Assessment</label>
            <textarea
              rows={2}
              readOnly
              value={formData.initialRiskAssessment || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none resize-none select-all"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-600">Suggested Next Action</label>
            <textarea
              rows={2}
              readOnly
              value={formData.suggestedNextAction || ''}
              placeholder="Awaiting AI extraction..."
              className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 cursor-not-allowed focus:outline-none resize-none select-all"
            />
          </div>
        </div>
      </div>

    </div>
  );
}