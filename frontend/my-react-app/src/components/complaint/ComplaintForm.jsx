import React from 'react';
import { useSelector } from 'react-redux';
import {
  FileText,
  RotateCcw,
  Database,
  Download,
  AlertTriangle,
  ClipboardList,
  GitBranch,
  Building2,
  ShieldAlert,
  Gauge,
  Sparkles,
} from 'lucide-react';
import FormField from './FormField';

export default function ComplaintForm({
  formData,
  onReset,
  onSubmit,
  isProcessing,
}) {
  const { downloadUrl } = useSelector((state) => state.complaint);
  const completeness = formData.completenessScore || 0;

  const getSeverityBadgeClass = (sev) => {
    switch (sev?.toLowerCase()) {
      case 'critical':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'major':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'minor':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getProgressColor = (score) => {
    if (score >= 85) return 'bg-emerald-500';
    if (score >= 45) return 'bg-indigo-500';
    return 'bg-amber-500';
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden">
      {/* ── Top Header & Action Controls ── */}
      <div className="px-6 py-5 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40 border-b border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <FileText className="w-4 h-4" />
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Complaint Intake Dossier
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-indigo-50 text-indigo-700 border border-indigo-200/80">
              <Sparkles className="w-3 h-3" />
              AI Automated
            </span>
          </div>
          <p className="text-xs text-slate-500 pl-10.5">
            Pharma Quality Assurance &amp; Technical Intake Ledger (Read-Only)
          </p>
        </div>

        <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 rounded-xl border border-slate-200 transition shadow-2xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            Clear Form
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isProcessing || !formData.productName}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl shadow-xs transition cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            Commit to Ledger
          </button>

          {downloadUrl && (
            <a
              href={downloadUrl}
              target="_blank"
              rel="noreferrer"
              download
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </a>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* ── Recurrence / Quality Alert Banner ── */}
        {formData.duplicateAlert && (
          <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-amber-900 text-xs flex items-start gap-3 shadow-2xs">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span className="leading-snug font-medium">{formData.duplicateAlert}</span>
          </div>
        )}

        {/* ── AI Intelligence Metrics KPI Bar ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* Completeness Card */}
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-slate-400" />
                Intake Completeness
              </span>
              <span className="text-xs font-bold text-slate-800 font-mono">
                {completeness}%
              </span>
            </div>
            <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
              <div
                className={`${getProgressColor(completeness)} h-full rounded-full transition-all duration-700`}
                style={{ width: `${completeness}%` }}
              />
            </div>
            {formData.missingFields?.length > 0 && (
              <p className="text-[10px] text-amber-700 truncate font-mono">
                Missing: {formData.missingFields.join(', ')}
              </p>
            )}
          </div>

          {/* Severity Classification Card */}
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
              ICH Q9 Severity
            </span>
            <div>
              <span
                className={`inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-lg border ${getSeverityBadgeClass(
                  formData.severity
                )}`}
              >
                {formData.severity || 'Pending AI Assessment'}
              </span>
            </div>
          </div>

          {/* Originating Unit Card */}
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Originating Site
            </span>
            <p className="text-xs font-semibold text-slate-800 truncate">
              {formData.originatingSiteBlock || 'Packaging Line 1'}
            </p>
          </div>
        </div>

        {/* ── Executive Summary Widget ── */}
        {formData.executiveSummary && (
          <div className="bg-indigo-50/60 border border-indigo-200/70 border-l-4 border-l-indigo-500 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-indigo-800 font-bold text-xs uppercase tracking-wider">
              <ClipboardList className="w-3.5 h-3.5" />
              Executive QA Summary
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {formData.executiveSummary}
            </p>
          </div>
        )}

        {/* ── Root Cause & CAPA Intelligence Section ── */}
        {(formData.potentialRootCauses?.length > 0 ||
          formData.capaRecommendations?.length > 0) && (
          <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/70 pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-indigo-600" />
                Root Cause &amp; CAPA Intelligence
              </h3>
              <span className="text-[10px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md font-semibold border border-indigo-200">
                ICH Q10
              </span>
            </div>

            {formData.potentialRootCauses?.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-600">
                  Hypothesized Failure Modes (5-Whys)
                </span>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pl-1">
                  {formData.potentialRootCauses.map((cause, idx) => (
                    <li key={idx} className="leading-snug">
                      {cause}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {formData.capaRecommendations?.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-600">
                  Proposed CAPA Matrix
                </span>
                <div className="space-y-2">
                  {formData.capaRecommendations.map((capa, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-xl border border-slate-200 flex justify-between items-start gap-3 text-xs shadow-2xs"
                    >
                      <div className="space-y-1">
                        <span
                          className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            capa.action_type === 'Corrective'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          }`}
                        >
                          {capa.action_type}
                        </span>
                        <p className="text-slate-800 leading-snug">{capa.action}</p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded-md border border-slate-200 shrink-0">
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
        <section className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold flex items-center justify-center">
                01
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Origin &amp; Customer Details
              </h2>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Auto-filled by AI</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Complaint Source"
              name="complaintSource"
              value={formData.complaintSource}
            />
            <FormField
              label="Customer Name"
              name="customerName"
              value={formData.customerName}
            />
          </div>
        </section>

        {/* ── Section 2: Product & Batch Identification ── */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold flex items-center justify-center">
                02
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Product &amp; Batch Identification
              </h2>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Auto-filled by AI</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Product Name"
              name="productName"
              value={formData.productName}
            />
            <FormField
              label="Product Strength / Grade"
              name="productStrength"
              value={formData.productStrength}
            />
            <FormField
              label="Batch / Lot Number"
              name="batchNumber"
              value={formData.batchNumber}
              mono
            />
            <FormField
              label="Affected Quantity"
              name="affectedQuantity"
              value={formData.affectedQuantity}
            />
            <FormField
              label="Manufacturing Date"
              name="manufacturingDate"
              value={formData.manufacturingDate}
            />
            <FormField
              label="Expiry Date"
              name="expiryDate"
              value={formData.expiryDate}
            />
          </div>
        </section>

        {/* ── Section 3: Defect Analysis & Quality Assessment ── */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold flex items-center justify-center">
                03
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Defect Analysis &amp; Quality Assessment
              </h2>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Auto-filled by AI</span>
          </div>
          <div className="space-y-4">
            <FormField
              label="Complaint Category"
              name="complaintCategory"
              value={formData.complaintCategory}
            />
            <FormField
              label="Complaint Description"
              name="complaintDescription"
              type="textarea"
              rows={2}
              value={formData.complaintDescription}
            />
            <FormField
              label="Initial Risk Assessment"
              name="initialRiskAssessment"
              type="textarea"
              rows={2}
              value={formData.initialRiskAssessment}
            />
            <FormField
              label="Suggested Next Action"
              name="suggestedNextAction"
              type="textarea"
              rows={2}
              value={formData.suggestedNextAction}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
