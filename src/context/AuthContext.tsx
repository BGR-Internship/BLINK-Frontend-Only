
import { createContext, useContext, useState, ReactNode } from 'react';

// Define User Type
export type UserRole = 'super_admin' | 'admin' | 'user';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    division?: string;
}

interface AuthContextType {
    user: User | null;
    login: (userData: User | UserRole, token?: string) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(() => {
        // Load from localStorage on boot
        const storedUser = localStorage.getItem('blink_user');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const login = (userData: User | UserRole, token?: string) => {
        // If userData is a string, it's a role (legacy/demo support)
        if (typeof userData === 'string') {
            const mockUser: User = {
                id: '1',
                name: userData === 'super_admin' ? 'Super Admin' : userData === 'admin' ? 'Admin User' : 'Regular User',
                email: `${userData}@blink.id`,
                role: userData,
                division: 'IT Development'
            };
            setUser(mockUser);
            localStorage.setItem('blink_user', JSON.stringify(mockUser));
            localStorage.setItem('blink_token', 'mock-token-123');
            return;
        }

        // Real Login Logic
        setUser(userData);
        localStorage.setItem('blink_user', JSON.stringify(userData));
        if (token) {
            localStorage.setItem('blink_token', token);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('blink_user');
        localStorage.removeItem('blink_token');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
