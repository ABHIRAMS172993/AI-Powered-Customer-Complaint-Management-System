import React from 'react';
import FormField from './FormField';
import { ShieldAlert, Lock } from 'lucide-react';

export default function ComplaintForm({ formData, onSubmit }) {
  // Check if Copilot has populated key required fields
  const isFilled = Boolean(formData.productName && formData.batchNumber);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Log Customer Complaint</h1>
            <Lock className="w-4 h-4 text-slate-400" title="Copilot-managed form (Read-Only)" />
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            API & FDF Quality Assurance Module •{' '}
            <span className="text-indigo-600 font-semibold">Auto-Managed by Copilot</span>
          </p>
        </div>

        {/* Dynamic Status Badge */}
        {isFilled ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200 transition-all duration-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Ready to Commit
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 transition-all duration-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            Pending Triage
          </span>
        )}
      </div>

      {/* 1. Origin & Customer Details */}
      <div className="space-y-3">
        <h2 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
          1. Origin & Customer Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Complaint Source"
            name="complaintSource"
            value={formData.complaintSource}
            readOnly
          />
          <FormField
            label="Customer Name"
            name="customerName"
            value={formData.customerName}
            readOnly
          />
        </div>
      </div>

      {/* 2. Product & Batch Identification */}
      <div className="space-y-3">
        <h2 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
          2. Product & Batch Identification
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Product Name"
            name="productName"
            value={formData.productName}
            readOnly
          />
          <FormField
            label="Product Strength / Grade"
            name="productStrength"
            value={formData.productStrength}
            readOnly
          />
          <FormField
            label="Batch / Lot Number"
            name="batchNumber"
            value={formData.batchNumber}
            readOnly
          />
          <FormField
            label="Affected Quantity"
            name="affectedQuantity"
            value={formData.affectedQuantity}
            readOnly
          />
          <FormField
            label="Manufacturing Date"
            name="manufacturingDate"
            value={formData.manufacturingDate}
            readOnly
          />
          <FormField
            label="Expiry Date"
            name="expiryDate"
            value={formData.expiryDate}
            readOnly
          />
        </div>
      </div>

      {/* 3. Facility & Material Impact */}
      <div className="space-y-3">
        <h2 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
          3. Facility & Material Impact
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Originating Site Block"
            name="originatingSiteBlock"
            type="select"
            options={['Manufacturing', 'Packaging Line 1', 'Quality Control', 'Warehouse Storage']}
            value={formData.originatingSiteBlock}
            readOnly
          />
          <FormField
            label="Impacted Non-Product Materials (NPM)"
            name="impactedMaterials"
            value={formData.impactedMaterials}
            readOnly
          />
        </div>
      </div>

      {/* 4. Defect Analysis */}
      <div className="space-y-3">
        <h2 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
          4. Defect Analysis
        </h2>
        <div className="space-y-3">
          <FormField
            label="Complaint Category"
            name="complaintCategory"
            value={formData.complaintCategory}
            readOnly
          />
          <FormField
            label="Complaint Description"
            name="complaintDescription"
            type="textarea"
            rows={2}
            value={formData.complaintDescription}
            readOnly
          />
        </div>
      </div>

      {/* AI Copilot Risk Assessment Card */}
      <div className="bg-slate-50/60 rounded-xl border border-indigo-100 p-4 space-y-3">
        <div className="flex items-center gap-2 text-indigo-900 font-semibold text-xs">
          <ShieldAlert className="w-4 h-4 text-indigo-600" />
          <span>AI copilot risk assessment</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField
            label="Severity (Suggested)"
            name="severity"
            value={formData.severity}
            readOnly
          />
          <FormField
            label="Suggested Next Action"
            name="suggestedNextAction"
            value={formData.suggestedNextAction}
            readOnly
          />
        </div>
        <FormField
          label="Initial Risk Assessment"
          name="initialRiskAssessment"
          type="textarea"
          rows={2}
          value={formData.initialRiskAssessment}
          readOnly
        />
      </div>

      {/* Commit Action Button */}
      <button
        type="button"
        disabled={!isFilled}
        onClick={onSubmit}
        className={`w-full py-3 text-xs font-semibold rounded-lg shadow transition ${
          isFilled
            ? 'bg-[#1e1e38] hover:bg-[#2b2b4e] text-white cursor-pointer'
            : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
        }`}
      >
        Commit to QMS Ledger
      </button>
    </div>
  );
}