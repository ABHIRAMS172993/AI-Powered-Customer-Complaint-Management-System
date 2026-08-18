import React from 'react';

export default function FormField({
  label,
  name,
  value,
  type = 'text',
  placeholder = 'Awaiting AI extraction..',
  options = [],
  rows = 3,
  className = '',
}) {
  // Styles for read-only / Copilot-managed inputs
  const readOnlyStyles =
    'w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-slate-700 placeholder:text-slate-400 cursor-not-allowed select-none focus:outline-none focus:ring-0 shadow-none';

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="block text-[11px] font-semibold text-slate-600">
        {label}
      </label>

      {type === 'textarea' ? (
        <textarea
          rows={rows}
          name={name}
          value={value || ''}
          readOnly
          tabIndex={-1}
          placeholder={placeholder}
          className={`${readOnlyStyles} resize-none leading-relaxed`}
        />
      ) : type === 'select' ? (
        <select
          name={name}
          value={value || ''}
          disabled
          tabIndex={-1}
          className={readOnlyStyles}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value || ''}
          readOnly
          tabIndex={-1}
          placeholder={placeholder}
          className={readOnlyStyles}
        />
      )}
    </div>
  );
}