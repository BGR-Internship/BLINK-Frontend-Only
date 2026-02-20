import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import defaultBanner from '../assets/banner.jpg';

// Types
export interface Banner {
    id: string;
    title: string;
    subtitle: string;
    image: string;
    color?: string; // To keep the gradient aesthetic
}

export interface SiteConfig {
    heroBanners: Banner[];
    popupBanners: Banner[];
    popupTitle: string;
    popupActive: boolean;
}

export interface Document {
    id: string;
    title: string;
    type: 'SKD' | 'SOP';
    division: string;
    classification: 'Public' | 'Private';
    date: string;
    fileUrl: string; // Mock url
    download_url?: string; // Real URL from backend
    is_active?: boolean;
    status: string; // 'active', 'inactive', 'ingesting', 'error'
}

interface AdminContextType {
    siteConfig: SiteConfig;
    updateSiteConfig: (config: Partial<SiteConfig>) => void;
    documents: Document[];
    addDocument: (doc: Omit<Document, 'id' | 'date' | 'is_active' | 'status'> & { file?: File }) => void;
    deleteDocument: (id: string) => void;
    toggleDocument: (id: string, currentStatus: boolean) => void;
    refreshDocuments: () => Promise<void>;
}

// Default Config
const defaultSiteConfig: SiteConfig = {
    heroBanners: [
        {
            id: '1',
            title: "Net Zero Emissions 2060",
            subtitle: "Challenge yourself to take action for a cleaner future.",
            image: "https://picsum.photos/seed/business/1200/600",
            color: "from-blue-600 to-indigo-600"
        },
        {
            id: '2',
            title: "Digital Transformation",
            subtitle: "Embracing technology to drive efficiency.",
            image: "https://picsum.photos/seed/tech/1200/600",
            color: "from-purple-600 to-pink-600"
        },
        {
            id: '3',
            title: "Safety First",
            subtitle: "Prioritizing safety in every operation.",
            image: "https://picsum.photos/seed/safety/1200/600",
            color: "from-orange-500 to-red-500"
        }
    ],
    popupBanners: [
        {
            id: 'p1',
            title: "Pengumuman Penting",
            subtitle: "Harap perhatikan jadwal maintenance sistem.",
            image: defaultBanner,
            color: "from-slate-800 to-slate-900"
        }
    ],
    popupTitle: "Pengumuman Penting",
    popupActive: true,
};

// Mock Initial Documents
const initialDocuments: Document[] = [
    { id: '1', title: 'Q1 Financial Report', type: 'SKD', division: 'Finance', classification: 'Private', date: '2024-03-01', fileUrl: '#', status: 'inactive' },
    { id: '2', title: 'Employee Handbook 2024', type: 'SOP', division: 'HR', classification: 'Public', date: '2024-01-15', fileUrl: '#', status: 'active' },
];

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider = ({ children }: { children: ReactNode }) => {
    const [siteConfig, setSiteConfig] = useState<SiteConfig>(defaultSiteConfig);
    const [documents, setDocuments] = useState<Document[]>([]);

    useEffect(() => {
        fetchDocuments();
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/settings');
            const data = await res.json();
            if (data) {
                setSiteConfig(prev => ({
                    ...prev,
                    popupActive: data.popup_active === '1' || data.popup_active === 'true'
                }));
            }
        } catch (e) {
            console.error("Failed to fetch settings", e);
        }
    };

    const updateSiteConfig = async (newConfig: Partial<SiteConfig>) => {
        // Optimistic UI Update
        setSiteConfig(prev => ({ ...prev, ...newConfig }));

        // Persist specific keys to DB
        if (newConfig.popupActive !== undefined) {
            try {
                await fetch('http://localhost:3000/api/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ popup_active: newConfig.popupActive ? '1' : '0' })
                });
            } catch (e) {
                console.error("Failed to save settings", e);
            }
        }
    };

    const fetchDocuments = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/documents');
            const data = await response.json();
            // Map properly if needed, but assuming API matches Document type roughly
            // API returns: id, title, division, classification, date, is_active
            setDocuments(data.map((doc: any) => ({
                id: doc.id || doc.filename || Math.random().toString(),
                title: doc.title || doc.filename || 'Untitled Document',
                type: doc.doc_type || doc.type || 'SKD',
                division: doc.division || 'General',
                classification: doc.classification || 'Public',
                date: doc.date || new Date().toISOString().split('T')[0],
                fileUrl: '#',
                download_url: doc.download_url,
                is_active: doc.status === 'active' || doc.status === 'Active',
                status: doc.status || 'inactive'
            })));
        } catch (error) {
            console.error("Failed to fetch documents:", error);
            // Fallback to initial if failed? Or empty
            setDocuments(initialDocuments);
        }
    };

    const addDocument = async (doc: Omit<Document, 'id' | 'date' | 'is_active' | 'status'> & { file?: File }) => {
        try {
            const formData = new FormData();
            formData.append('title', doc.title);
            formData.append('division', doc.division);
            formData.append('classification', doc.classification);
            if (doc.file) {
                formData.append('file', doc.file);
            }

            const response = await fetch('http://localhost:3000/api/documents', {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                await fetchDocuments(); // Reload list
            } else {
                console.error("Failed to upload");
            }
        } catch (e) {
            console.error("Error uploading:", e);
        }
    };

    const deleteDocument = (id: string) => {
        // Implement delete API if available, else local
        setDocuments(prev => prev.filter(d => d.id !== id));
    };

    const toggleDocument = async (id: string, currentStatus: boolean) => {
        try {
            await fetch('http://localhost:3000/api/documents/toggle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, is_active: !currentStatus })
            });
            await fetchDocuments(); // Reload
        } catch (e) {
            console.error("Failed to toggle document:", e);
        }
    };

    return (
        <AdminContext.Provider value={{ siteConfig, updateSiteConfig, documents, addDocument, deleteDocument, toggleDocument, refreshDocuments: fetchDocuments }}>
            {children}
        </AdminContext.Provider>
    );
};

export const useAdmin = () => {
    const context = useContext(AdminContext);
    if (context === undefined) {
        throw new Error('useAdmin must be used within an AdminProvider');
    }
    return context;
};
