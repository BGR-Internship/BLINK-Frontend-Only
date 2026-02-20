import { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import { Plus, Search, Edit2, Trash2, X, Save, Grid, ExternalLink } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import clsx from 'clsx';
import ConfirmModal from '../../components/ui/ConfirmModal';

// Type definition matching DB and Frontend
type Application = {
    id: string;
    nama_aplikasi: string;
    kepanjangan: string; // Changed from deskripsi_aplikasi
    icon: string;
    link: string;
    created_at?: string;
};

const ApplicationManagement = () => {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal & Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingApp, setEditingApp] = useState<Application | null>(null);
    const [formData, setFormData] = useState<Partial<Application>>({
        nama_aplikasi: '',
        kepanjangan: '',
        icon: 'FolderKanban',
        link: ''
    });

    // Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [appToDelete, setAppToDelete] = useState<Application | null>(null);

    // Dynamic Icon Helpers
    const [iconSearch, setIconSearch] = useState('');
    const [showIconPicker, setShowIconPicker] = useState(false);

    // --- Fetch Data ---
    const fetchApplications = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('aplikasi')
                .select('*')
                .order('nama_aplikasi', { ascending: true });

            if (error) throw error;
            setApplications(data || []);
        } catch (error) {
            console.error('Error fetching applications:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    // --- Form Handlers ---
    const handleOpenModal = (app?: Application) => {
        if (app) {
            setEditingApp(app);
            setFormData({
                nama_aplikasi: app.nama_aplikasi,
                kepanjangan: app.kepanjangan,
                icon: app.icon, // Keep as is, BentoGrid handles the <Tag> format if needed
                link: app.link
            });
        } else {
            setEditingApp(null);
            setFormData({
                nama_aplikasi: '',
                kepanjangan: '',
                icon: 'FolderKanban',
                link: ''
            });
        }
        setIsModalOpen(true);
        setShowIconPicker(false);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingApp(null);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingApp) {
                // Update
                const { error } = await supabase
                    .from('aplikasi')
                    .update({
                        nama_aplikasi: formData.nama_aplikasi,
                        kepanjangan: formData.kepanjangan,
                        icon: formData.icon,
                        link: formData.link
                    })
                    .eq('id', editingApp.id);

                if (error) throw error;
            } else {
                // Insert
                const { error } = await supabase
                    .from('aplikasi')
                    .insert([{
                        nama_aplikasi: formData.nama_aplikasi,
                        kepanjangan: formData.kepanjangan,
                        icon: formData.icon,
                        link: formData.link
                    }]);

                if (error) throw error;
            }

            fetchApplications();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving application:', error);
            alert('Failed to save application. Please check the console for details.');
        }
    };

    // --- Delete Handlers ---
    const handleDeleteClick = (app: Application) => {
        setAppToDelete(app);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!appToDelete) return;
        try {
            const { error } = await supabase
                .from('aplikasi')
                .delete()
                .eq('id', appToDelete.id);

            if (error) throw error;

            fetchApplications();
            setIsDeleteModalOpen(false);
            setAppToDelete(null);
        } catch (error) {
            console.error('Error deleting application:', error);
            alert('Failed to delete. It might be referenced elsewhere.');
        }
    };

    // --- Filtered Data ---
    const filteredApps = applications.filter(app =>
        app.nama_aplikasi.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.kepanjangan && app.kepanjangan.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    // --- Icon Picker Logic ---
    // Helper to clean icon name if it comes as <Icon />
    const getCleanIconName = (iconName: string = '') => {
        return iconName.replace(/[<>/\s]/g, '');
    };

    // Get valid Lucide icons
    const validIcons = Object.keys(LucideIcons)
        .filter(key => isNaN(Number(key)) && key !== 'createLucideIcon' && key !== 'default')
        .filter(key => key.toLowerCase().includes(iconSearch.toLowerCase()))
        .slice(0, 50); // Limit to 50 for performance

    const cleanIconName = getCleanIconName(formData.icon as string);
    const SelectedIcon = (LucideIcons as any)[cleanIconName] || LucideIcons.HelpCircle;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Manajemen Aplikasi</h1>
                    <p className="text-slate-500 dark:text-slate-400">Kelola daftar aplikasi yang muncul di dashboard utama.</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center justify-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                >
                    <Plus size={20} />
                    <span>Tambah Aplikasi</span>
                </button>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                    type="text"
                    placeholder="Cari aplikasi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
            </div>

            {/* List */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-200">Aplikasi</th>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-200">Deskripsi</th>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-200">Link</th>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-200 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">Memuat data...</td>
                                </tr>
                            ) : filteredApps.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">Tidak ada aplikasi ditemukan.</td>
                                </tr>
                            ) : (
                                filteredApps.map((app) => {
                                    const appIconClean = getCleanIconName(app.icon);
                                    const AppIcon = (LucideIcons as any)[appIconClean] || LucideIcons.Box;
                                    return (
                                        <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                                        <AppIcon size={20} />
                                                    </div>
                                                    <span className="font-medium text-slate-900 dark:text-white">{app.nama_aplikasi}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                                                {app.kepanjangan}
                                            </td>
                                            <td className="px-6 py-4">
                                                {app.link ? (
                                                    <a
                                                        href={app.link}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 text-primary hover:underline"
                                                    >
                                                        Visit <ExternalLink size={12} />
                                                    </a>
                                                ) : <span className="text-slate-400">-</span>}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleOpenModal(app)}
                                                        className="p-2 rounded-lg hover:bg-amber-50 text-amber-600 dark:text-amber-500 hover:text-amber-700 transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit2 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteClick(app)}
                                                        className="p-2 rounded-lg hover:bg-rose-50 text-rose-600 dark:text-rose-500 hover:text-rose-700 transition-colors"
                                                        title="Hapus"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit/Create Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                                {editingApp ? 'Edit Aplikasi' : 'Tambah Aplikasi Baru'}
                            </h3>
                            <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nama Aplikasi</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.nama_aplikasi}
                                    onChange={e => setFormData({ ...formData, nama_aplikasi: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary/20 outline-none"
                                    placeholder="Contoh: Portal HR, E-Procurement"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Deskripsi / Kepanjangan</label>
                                <textarea
                                    rows={3}
                                    value={formData.kepanjangan}
                                    onChange={e => setFormData({ ...formData, kepanjangan: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                                    placeholder="Penjelasan singkat atau kepanjangan dari nama aplikasi..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Icon</label>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setShowIconPicker(!showIconPicker)}
                                        className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <SelectedIcon size={20} className="text-primary" />
                                            <span>{getCleanIconName(formData.icon)}</span>
                                        </div>
                                        <Grid size={16} className="text-slate-400" />
                                    </button>

                                    {/* Icon Picker Dropdown */}
                                    {showIconPicker && (
                                        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-10 max-h-60 overflow-y-auto">
                                            <input
                                                type="text"
                                                autoFocus
                                                placeholder="Cari icon (English)..."
                                                value={iconSearch}
                                                onChange={e => setIconSearch(e.target.value)}
                                                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 mb-3 text-sm dark:bg-slate-900 dark:text-white"
                                            />
                                            <div className="grid grid-cols-5 gap-2">
                                                {validIcons.map(iconName => {
                                                    const IconComp = (LucideIcons as any)[iconName];
                                                    return (
                                                        <button
                                                            key={iconName}
                                                            type="button"
                                                            onClick={() => {
                                                                setFormData({ ...formData, icon: iconName });
                                                                setShowIconPicker(false);
                                                            }}
                                                            className={clsx(
                                                                "p-2 rounded-lg flex flex-col items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors",
                                                                getCleanIconName(formData.icon) === iconName ? "bg-primary/10 text-primary" : "text-slate-500"
                                                            )}
                                                            title={iconName}
                                                        >
                                                            <IconComp size={20} />
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Link URL</label>
                                <input
                                    type="url"
                                    required
                                    value={formData.link}
                                    onChange={e => setFormData({ ...formData, link: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary/20 outline-none"
                                    placeholder="https://"
                                />
                            </div>

                            {/* Modal Footer */}
                            <div className="pt-4 flex items-center justify-end gap-3 mt-4 border-t border-slate-100 dark:border-slate-700">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors font-medium"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors font-medium flex items-center gap-2 shadow-lg shadow-primary/20"
                                >
                                    <Save size={18} />
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirm Delete Modal */}
            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Hapus Aplikasi?"
                message={`Apakah Anda yakin ingin menghapus aplikasi "${appToDelete?.nama_aplikasi}"? Tindakan ini tidak dapat dibatalkan.`}
                confirmText="Hapus Aplikasi"
                variant="danger"
            />
        </div>
    );
};

export default ApplicationManagement;
