import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PDFPreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    fileUrl: string;
    title: string;
}

const PDFPreviewModal = ({ isOpen, onClose, fileUrl, title }: PDFPreviewModalProps) => {
    // If we have a relative URL (which we usually do), ensure it points to the backend properly if needed.
    // However, if documentController returns a full URL (including http://localhost:8000), we are good.
    // If it's a relative URL, the iframe might try to fetch from frontend dev server.
    // We already updated documentController.js to prepend pythonBaseUrl, so fileUrl should be absolute.

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="relative w-full max-w-5xl h-[85vh] bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col"
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800">
                            <h3 className="font-semibold text-lg text-slate-800 dark:text-white truncate pr-4">
                                {title}
                            </h3>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-500 dark:text-slate-400"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="flex-1 bg-slate-50 dark:bg-slate-900 overflow-hidden">
                            {fileUrl ? (
                                <iframe
                                    src={fileUrl}
                                    title={title}
                                    className="w-full h-full border-0"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-slate-400">
                                    File URL not available
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PDFPreviewModal;
