import React from 'react';

export default function FormField({
  label,
  name,
  value,
  type = 'text',
  placeholder = 'Awaiting AI extraction...',
  options = [],
  rows = 2,
  mono = false,
  className = '',
}) {
  const hasValue = Boolean(value && String(value).trim().length > 0);

  const baseStyles = `w-full px-3.5 py-2.5 rounded-xl text-xs transition-colors focus:outline-none select-all cursor-not-allowed ${
    mono ? 'font-mono' : ''
  } ${
    hasValue
      ? 'bg-white border border-slate-300 text-slate-900 font-medium shadow-2xs'
      : 'bg-slate-50/80 border border-dashed border-slate-200 text-slate-500 placeholder:text-slate-400 placeholder:italic'
  }`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="block text-[11px] font-semibold text-slate-600">
          {label}
        </label>
        {hasValue && (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200/70">
            <span className="w-1 h-1 rounded-full bg-emerald-500" />
            Extracted
          </span>
        )}
      </div>

      {type === 'textarea' ? (
        <textarea
          rows={rows}
          name={name}
          value={value || ''}
          readOnly
          tabIndex={-1}
          placeholder={placeholder}
          className={`${baseStyles} resize-none leading-relaxed`}
        />
      ) : type === 'select' ? (
        <select
          name={name}
          value={value || ''}
          disabled
          tabIndex={-1}
          className={baseStyles}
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
          className={baseStyles}
        />
      )}
    </div>
  );
}
