import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, Trash2 } from 'lucide-react';
import clsx from 'clsx';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm?: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info' | 'success';
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText,
    cancelText = "Batal",
    variant = "info"
}) => {

    const backdropVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1 }
    };

    const modalVariants = {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.95, y: 20 }
    };

    const getIcon = () => {
        switch (variant) {
            case 'danger': return <Trash2 size={28} className="text-white" />;
            case 'warning': return <AlertTriangle size={28} className="text-white" />;
            case 'success': return <CheckCircle2 size={28} className="text-white" />;
            case 'info':
            default: return <Info size={28} className="text-white" />;
        }
    };

    const getHeaderColor = () => {
        switch (variant) {
            case 'danger': return 'bg-rose-500';
            case 'warning': return 'bg-amber-500';
            case 'success': return 'bg-emerald-500';
            case 'info':
            default: return 'bg-sky-500';
        }
    };

    const getConfirmButtonClass = () => {
        switch (variant) {
            case 'danger': return 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/30';
            case 'warning': return 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/30';
            case 'success': return 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30';
            case 'info':
            default: return 'bg-sky-500 hover:bg-sky-600 shadow-sky-500/30';
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        variants={backdropVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        className="relative w-full max-w-sm bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden z-10"
                        variants={modalVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    >
                        {/* Header/Icon Area */}
                        <div className={clsx("h-24 flex items-center justify-center relative overflow-hidden", getHeaderColor())}>
                            {/* Decorative Circles */}
                            <div className="absolute w-32 h-32 bg-white/20 rounded-full -top-10 -right-10 blur-xl" />
                            <div className="absolute w-24 h-24 bg-white/10 rounded-full -bottom-10 -left-10 blur-lg" />

                            <div className="relative z-10 p-4 bg-white/20 rounded-2xl backdrop-blur-md shadow-lg">
                                {getIcon()}
                            </div>

                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-1 text-white/70 hover:text-white rounded-full hover:bg-white/20 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="px-6 py-8 text-center">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                                {title}
                            </h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                                {message}
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="p-6 pt-0 flex gap-3">
                            <button
                                onClick={onClose}
                                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                            >
                                {cancelText}
                            </button>
                            {onConfirm && (
                                <button
                                    onClick={() => {
                                        onConfirm();
                                        onClose();
                                    }}
                                    className={clsx(
                                        "flex-1 py-2.5 rounded-xl text-white font-bold shadow-lg transition-all transform active:scale-95",
                                        getConfirmButtonClass()
                                    )}
                                >
                                    {confirmText || "Confirm"}
                                </button>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ConfirmModal;