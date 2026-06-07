import React from 'react';

export default function ErrorView() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center h-full min-h-[60vh]">
      <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 shadow-sm border border-red-100">
        <svg fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-10 h-10">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h2 className="text-3xl font-semibold text-slate-800 mb-3 tracking-tight">Connection Failed</h2>
      <p className="text-slate-500 max-w-sm mb-8 text-sm leading-relaxed">
        We couldn't reach the health services. Please try again later or check your device settings.
      </p>
      <button className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-8 rounded-2xl transition-all duration-300 shadow-md shadow-slate-900/20 active:scale-95">
        Retry Connection
      </button>
    </div>
  );
}
