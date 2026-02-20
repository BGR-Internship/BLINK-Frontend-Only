import { useState, useEffect } from 'react';
import { useAdmin, Document } from '../../context/AdminContext';
import { Trash2, FileText, Upload, Plus, Minus, Search } from 'lucide-react';
import PDFPreviewModal from '../../components/PDFPreviewModal';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmModal from '../../components/ui/ConfirmModal';

const DocumentManager = () => {

    const [isFormOpen, setIsFormOpen] = useState(false);

    // Form State
    const [title, setTitle] = useState('');
    const [division, setDivision] = useState('Finance');
    const [docType, setDocType] = useState<'SKD' | 'SOP'>('SKD');
    const [classification, setClassification] = useState<'Public' | 'Private'>('Public');
    const [file, setFile] = useState<File | null>(null);

    // Preview State
    const [previewDoc, setPreviewDoc] = useState<Document | null>(null);

    // Modal State
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [toggleId, setToggleId] = useState<string | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const { documents, addDocument, deleteDocument, toggleDocument, refreshDocuments } = useAdmin();

    // Filter State
    const [filterDivision, setFilterDivision] = useState('All');
    const [filterType, setFilterType] = useState('All');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Filter Logic
    const filteredDocuments = documents.filter(doc => {
        const matchesDivision = filterDivision === 'All' || doc.division === filterDivision;
        const matchesType = filterType === 'All' || doc.type === filterType;

        let matchesDate = true;
        if (startDate && endDate) {
            matchesDate = doc.date >= startDate && doc.date <= endDate;
        } else if (startDate) {
            matchesDate = doc.date >= startDate;
        } else if (endDate) {
            matchesDate = doc.date <= endDate;
        }

        const matchesSearch = (doc.title || '').toLowerCase().includes(searchTerm.toLowerCase());

        return matchesDivision && matchesType && matchesDate && matchesSearch;
    });


    // Polling for updates (every 2 seconds)
    useEffect(() => {
        const interval = setInterval(() => {
            refreshDocuments();
        }, 2000);
        return () => clearInterval(interval);
    }, [refreshDocuments]);

    const handleUpload = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title) return;

        addDocument({
            title,
            type: docType,
            division,
            classification,
            fileUrl: '#',
            file: file || undefined // Pass file to context
        });

        // Reset
        setIsFormOpen(false);
        setShowSuccessModal(true);

        // Reset
        setTitle('');
        setDivision('Finance');
        setDocType('SKD');
        setClassification('Public');
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleDocTypeChange = (type: 'SKD' | 'SOP') => {
        setDocType(type);
        if (type === 'SOP') {
            setClassification('Public');
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Manajemen Dokumen</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">Unggah dan kelola dokumen divisi</p>
                </div>
                <button
                    onClick={() => setIsFormOpen(!isFormOpen)}
                    className={clsx(
                        "flex items-center gap-2 px-4 py-2 text-white rounded-xl transition-colors shadow-lg",
                        isFormOpen
                            ? "bg-secondary hover:bg-orange-600 shadow-orange-500/20"
                            : "bg-primary hover:bg-teal-600 shadow-primary/20"
                    )}
                >
                    {isFormOpen ? <Minus size={20} /> : <Plus size={20} />}
                    <span>{isFormOpen ? "Unggah Dokumen" : "Unggah Dokumen"}</span>
                </button>
            </header>

            {/* Upload Form */}
            <AnimatePresence>
                {isFormOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <form onSubmit={handleUpload} className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-700 mb-8 space-y-6">
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-700 pb-4">Dokumen Baru</h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Judul Dokumen</label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="e.g. Q1 Financial Report"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Divisi</label>
                                    <select
                                        value={division}
                                        onChange={(e) => setDivision(e.target.value)}
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    >
                                        <option value="Finance">Finance</option>
                                        <option value="HR">Human Resources</option>
                                        <option value="IT">IT & Tech</option>
                                        <option value="Legal">Legal</option>
                                        <option value="Operations">Operations</option>
                                    </select>
                                </div>

                                {/* Document Type & Classification */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Tipe Dokumen</label>
                                    <div className="flex items-center gap-4 mb-3">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                checked={docType === 'SKD'}
                                                onChange={() => handleDocTypeChange('SKD')}
                                                className="text-primary focus:ring-primary"
                                            />
                                            <span className="text-slate-700 dark:text-slate-300">SKD</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                checked={docType === 'SOP'}
                                                onChange={() => handleDocTypeChange('SOP')}
                                                className="text-primary focus:ring-primary"
                                            />
                                            <span className="text-slate-700 dark:text-slate-300">SOP</span>
                                        </label>
                                    </div>

                                    {/* Classification Dropdown */}
                                    <motion.div
                                        animate={{ opacity: docType === 'SOP' ? 0.6 : 1 }}
                                    >
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Klasifikasi</label>
                                        <select
                                            value={classification}
                                            onChange={(e) => setClassification(e.target.value as 'Public' | 'Private')}
                                            disabled={docType === 'SOP'}
                                            className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <option value="Public">Public</option>
                                            <option value="Private">Private</option>
                                        </select>
                                    </motion.div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Unggah Berkas</label>
                                    <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl p-4 flex flex-col items-center justify-center text-slate-400 hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer">
                                        <input
                                            type="file"
                                            accept="application/pdf"
                                            onChange={handleFileChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                        <Upload size={24} className="mb-2" />
                                        <span className="text-sm">{file ? file.name : "Klik untuk unggah PDF"}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button type="submit" className="px-6 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-xl hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors">
                                    Unggah Dokumen
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Unified Card: Filter + Table */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">

                {/* Filter Section (Embedded) */}
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-wrap gap-4 items-end bg-slate-50/50 dark:bg-slate-800/50">
                    <div className="flex-1 min-w-[300px]">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Cari Dokumen</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Cari nama dokumen..."
                                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                    </div>

                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tipe</label>
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                            <option value="All">Semua Tipe</option>
                            <option value="SKD">SKD</option>
                            <option value="SOP">SOP</option>
                        </select>
                    </div>

                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Divisi</label>
                        <select
                            value={filterDivision}
                            onChange={(e) => setFilterDivision(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                            <option value="All">Semua Divisi</option>
                            <option value="Finance">Finance</option>
                            <option value="HR">Human Resources</option>
                            <option value="IT">IT & Tech</option>
                            <option value="Legal">Legal</option>
                            <option value="Operations">Operations</option>
                        </select>
                    </div>

                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Dari Tanggal</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Sampai Tanggal</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    {(filterDivision !== 'All' || filterType !== 'All' || startDate || endDate || searchTerm) && (
                        <button
                            onClick={() => {
                                setFilterDivision('All');
                                setFilterType('All');
                                setStartDate('');
                                setEndDate('');
                                setSearchTerm('');
                            }}
                            className="px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors font-medium text-sm h-[42px]"
                        >
                            Reset
                        </button>
                    )}
                </div>


                {/* Document List */}
                <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-400">Dokumen</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-400">Tipe</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-400">Divisi</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-400">Tanggal</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-400">Klasifikasi</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-400">Status</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-400 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                            {filteredDocuments.map((doc) => (
                                <tr key={doc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div
                                                onClick={() => doc.download_url && setPreviewDoc(doc)}
                                                className="p-2 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-lg cursor-pointer hover:bg-red-100 transition-colors"
                                            >
                                                <FileText size={20} />
                                            </div>
                                            <span
                                                onClick={() => doc.download_url && setPreviewDoc(doc)}
                                                className="font-medium text-slate-700 dark:text-slate-200 cursor-pointer hover:text-primary hover:underline transition-colors"
                                                title="Click to preview"
                                            >
                                                {doc.title}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-md text-xs font-semibold">
                                            {doc.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{doc.division}</td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-500 text-sm">{doc.date}</td>
                                    <td className="px-6 py-4">
                                        <span className={clsx(
                                            "px-2.5 py-1 rounded-full text-xs font-medium",
                                            doc.classification === 'Public' ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300" : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300"
                                        )}>
                                            {doc.classification}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => setToggleId(doc.id)}
                                            disabled={doc.status === 'ingesting'}
                                            className={clsx(
                                                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                                                doc.status === 'ingesting'
                                                    ? 'bg-amber-400 cursor-wait'
                                                    : doc.is_active ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-600',
                                                doc.status === 'ingesting' && "opacity-80"
                                            )}
                                        >
                                            <span
                                                className={clsx(
                                                    "inline-block h-4 w-4 transform rounded-full bg-white transition-transform flex items-center justify-center",
                                                    doc.is_active ? 'translate-x-6' : 'translate-x-1'
                                                )}
                                            >
                                                {doc.status === 'ingesting' && (
                                                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                                )}
                                            </span>
                                        </button>
                                        {doc.status === 'ingesting' && (
                                            <span className="ml-2 text-xs text-amber-500 font-medium animate-pulse">
                                                Proses...
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => setDeleteId(doc.id)}
                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                            title="Delete Document"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {documents.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center">
                                            <FileText size={48} className="mb-4 opacity-20" />
                                            <p>Tidak ada dokumen ditemukan</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Delete Confirmation Modal */}
                <ConfirmModal
                    isOpen={!!deleteId}
                    onClose={() => setDeleteId(null)}
                    onConfirm={() => {
                        if (deleteId) deleteDocument(deleteId);
                    }}
                    title="Hapus Dokumen?"
                    message="Apakah Anda yakin ingin menghapus dokumen ini? Tindakan ini tidak dapat dibatalkan."
                    confirmText="Hapus"
                    variant="danger"
                />

                {/* Success Upload Modal */}
                <ConfirmModal
                    isOpen={showSuccessModal}
                    onClose={() => setShowSuccessModal(false)}
                    onConfirm={() => setShowSuccessModal(false)}
                    title="Berhasil Diunggah!"
                    message="Dokumen baru telah berhasil ditambahkan ke sistem."
                    confirmText="OK"
                    variant="success"
                />

                {/* Application Toggle Modal */}
                <ConfirmModal
                    isOpen={!!toggleId}
                    onClose={() => setToggleId(null)}
                    onConfirm={() => {
                        const doc = documents.find(d => d.id === toggleId);
                        if (doc) toggleDocument(doc.id, !!doc.is_active);
                    }}
                    title={documents.find(d => d.id === toggleId)?.is_active ? "Deactivate Document?" : "Activate Document?"}
                    message={
                        documents.find(d => d.id === toggleId)?.is_active
                            ? "This document will be hidden from users."
                            : "This document will be visible to users."
                    }
                    confirmText={documents.find(d => d.id === toggleId)?.is_active ? "Deactivate" : "Activate"}
                    variant={documents.find(d => d.id === toggleId)?.is_active ? "warning" : "info"}
                />

                {/* Preview Modal */}
                <PDFPreviewModal
                    isOpen={!!previewDoc}
                    onClose={() => setPreviewDoc(null)}
                    fileUrl={previewDoc?.download_url || ''}
                    title={previewDoc?.title || ''}
                />
            </div>
        </div>
    );
};

export default DocumentManager;
