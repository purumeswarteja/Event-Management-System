import React from 'react'

const ConfirmationModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    // message,
    refundInfo

  }) => {
    if (!isOpen) return null;
  
    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl p-6 w-[90%] max-w-md text-slate-100">
          <h2 className="text-xl font-semibold text-white mb-3">
            {title}
          </h2>
  
          <p className="text-slate-400 mb-6">
            {refundInfo ? `Are you sure you want to cancel your registration? This action cannot be undone. Total ₹${refundInfo.refundData.refundAmount} will be refunded.` : 'Cannot cancel due to an error'}
          </p>
  
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition"
            >
              Cancel
            </button>
  
            {
              refundInfo ? (
                <button
              onClick={onConfirm}
              className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
            >
              Confirm
            </button>
              ) : (null)
            }
          </div>
        </div>
      </div>
    );
  };
  
  export default ConfirmationModal;