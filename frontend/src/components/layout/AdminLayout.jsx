import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    FiHome, FiBook, FiBookOpen, FiUsers, FiGrid,
    FiClock, FiDollarSign, FiSettings, FiLogOut,
    FiMenu, FiX, FiChevronDown
} from 'react-icons/fi';

const AdminLayout = ({ children, title }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const menuItems = [
        { path: '/admin', icon: FiHome, label: 'Dashboard' },
        { path: '/admin/students', icon: FiUsers, label: 'Students' },
        { path: '/admin/books', icon: FiBook, label: 'Books' },
        { path: '/admin/borrow-requests', icon: FiBookOpen, label: 'Borrow Requests' },
        { path: '/admin/seats', icon: FiGrid, label: 'Seats' },
        { path: '/admin/shifts', icon: FiClock, label: 'Shifts' },
        { path: '/admin/allocations', icon: FiGrid, label: 'Allocations' },
        { path: '/admin/payments', icon: FiDollarSign, label: 'Payments' },
        { path: '/admin/settings', icon: FiSettings, label: 'Settings' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-secondary-50">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-secondary-900 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
                <div className="flex items-center justify-between h-16 px-6 bg-secondary-800">
                    <Link to="/admin" className="text-xl font-bold text-white">
                        📚 LMS Admin
                    </Link>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white">
                        <FiX size={24} />
                    </button>
                </div>

                <nav className="mt-6 px-4">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center px-4 py-3 mb-1 rounded-lg transition-all duration-200 ${isActive
                                        ? 'bg-primary-600 text-white'
                                        : 'text-secondary-300 hover:bg-secondary-800 hover:text-white'
                                    }`}
                            >
                                <Icon className="mr-3" size={20} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="absolute bottom-0 left-0 right-0 p-4">
                    <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-3 text-secondary-300 hover:bg-secondary-800 hover:text-white rounded-lg transition-all"
                    >
                        <FiLogOut className="mr-3" size={20} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : ''}`}>
                {/* Top bar */}
                <header className="sticky top-0 z-40 h-16 bg-white shadow-sm flex items-center justify-between px-6">
                    <div className="flex items-center">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="mr-4 text-secondary-600 lg:hidden">
                            <FiMenu size={24} />
                        </button>
                        <h1 className="text-xl font-semibold text-secondary-800">{title}</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                                <span className="text-primary-700 font-medium">{user?.name?.charAt(0)}</span>
                            </div>
                            <span className="ml-2 text-secondary-700 font-medium">{user?.name}</span>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-6">
                    {children}
                </main>
            </div>

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    );
};

export default AdminLayout;
