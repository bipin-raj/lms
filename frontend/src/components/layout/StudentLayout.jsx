import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiHome, FiBook, FiBookOpen, FiGrid, FiLogOut, FiMenu, FiX } from 'react-icons/fi';

const StudentLayout = ({ children, title }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const menuItems = [
        { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
        { path: '/books', icon: FiBook, label: 'Browse Books' },
        { path: '/my-books', icon: FiBookOpen, label: 'My Books' },
        { path: '/my-seat', icon: FiGrid, label: 'My Seat' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
            {/* Top Navigation */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <Link to="/dashboard" className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                                📚 Library
                            </Link>
                        </div>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center space-x-1">
                            {menuItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${isActive
                                                ? 'bg-primary-100 text-primary-700'
                                                : 'text-secondary-600 hover:bg-secondary-100'
                                            }`}
                                    >
                                        <Icon className="mr-2" size={18} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="hidden md:flex items-center">
                                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
                                    <span className="text-white font-medium text-sm">{user?.name?.charAt(0)}</span>
                                </div>
                                <div className="ml-2">
                                    <p className="text-sm font-medium text-secondary-800">{user?.name}</p>
                                    <p className="text-xs text-secondary-500">{user?.studentId}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="hidden md:flex items-center px-3 py-2 text-secondary-600 hover:text-red-600 transition-colors"
                            >
                                <FiLogOut size={20} />
                            </button>
                            <button onClick={() => setSidebarOpen(true)} className="md:hidden text-secondary-600">
                                <FiMenu size={24} />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Sidebar */}
            <div className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
                <div className={`absolute right-0 top-0 bottom-0 w-72 bg-white shadow-xl transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="flex items-center justify-between p-4 border-b">
                        <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
                                <span className="text-white font-medium">{user?.name?.charAt(0)}</span>
                            </div>
                            <div className="ml-3">
                                <p className="font-medium text-secondary-800">{user?.name}</p>
                                <p className="text-sm text-secondary-500">{user?.studentId}</p>
                            </div>
                        </div>
                        <button onClick={() => setSidebarOpen(false)}>
                            <FiX size={24} className="text-secondary-600" />
                        </button>
                    </div>
                    <nav className="p-4">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center px-4 py-3 mb-1 rounded-lg transition-all ${isActive
                                            ? 'bg-primary-100 text-primary-700'
                                            : 'text-secondary-600 hover:bg-secondary-100'
                                        }`}
                                >
                                    <Icon className="mr-3" size={20} />
                                    {item.label}
                                </Link>
                            );
                        })}
                        <button
                            onClick={handleLogout}
                            className="flex items-center w-full px-4 py-3 mt-4 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                            <FiLogOut className="mr-3" size={20} />
                            Logout
                        </button>
                    </nav>
                </div>
            </div>

            {/* Main content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {title && (
                    <h1 className="text-2xl font-bold text-secondary-800 mb-6">{title}</h1>
                )}
                {children}
            </main>
        </div>
    );
};

export default StudentLayout;
