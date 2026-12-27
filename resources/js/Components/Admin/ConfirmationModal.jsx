import { useEffect, useRef } from 'react';
import { danger, display, primary, secondary } from './ui';

export default function ConfirmationModal({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', type = 'danger' }) {
    const dialog = useRef(null);

    useEffect(() => {
        if (isOpen) dialog.current?.showModal();
        else dialog.current?.close();
    }, [isOpen]);

    return (
        <dialog
            ref={dialog}
            onClose={onClose}
            aria-labelledby="confirm-title"
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-7 text-[#0b1a38] backdrop:bg-[#0b1a38]/50"
        >
            <h2 id="confirm-title" className={`${display} text-2xl font-semibold`}>{title}</h2>
            <p className="mt-2 text-[#51607c]">{message}</p>
            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onClose} className={secondary}>Cancel</button>
                <button
                    type="button"
                    onClick={() => {
                        onConfirm();
                        onClose();
                    }}
                    className={type === 'danger' ? danger : primary}
                >
                    {confirmText}
                </button>
            </div>
        </dialog>
    );
}
