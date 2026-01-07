import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import api from '../../services/api';
import { FiUsers, FiBook, FiGrid, FiDollarSign, FiClock, FiAlertTriangle, FiBookOpen } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [stats, setStats] = useState({
        students: 0,
        books: 0,
        seats: 0,
        pendingRequests: 0,
        overdueBooks: 0,
        activeAllocations: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [students, books, seats, borrows, allocations] = await Promise.all([
                api.get('/students'),
                api.get('/books'),
                api.get('/seats'),
                api.get('/borrow/requests'),
                api.get('/allocations')
            ]);

            setStats({
                students: students.data.count || 0,
                books: books.data.count || 0,
                seats: seats.data.count || 0,
                pendingRequests: borrows.data.data?.filter(b => b.status === 'requested').length || 0,
                overdueBooks: borrows.data.data?.filter(b => b.status === 'overdue').length || 0,
                activeAllocations: allocations.data.data?.filter(a => a.status === 'active').length || 0
            });
        } catch (error) {
            console.error('Failed to fetch stats');
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { icon: FiUsers, label: 'Total Students', value: stats.students, color: 'blue', link: '/admin/students' },
        { icon: FiBook, label: 'Total Books', value: stats.books, color: 'green', link: '/admin/books' },
        { icon: FiGrid, label: 'Total Seats', value: stats.seats, color: 'purple', link: '/admin/seats' },
        { icon: FiBookOpen, label: 'Pending Requests', value: stats.pendingRequests, color: 'yellow', link: '/admin/borrow-requests' },
        { icon: FiAlertTriangle, label: 'Overdue Books', value: stats.overdueBooks, color: 'red', link: '/admin/borrow-requests' },
        { icon: FiClock, label: 'Active Allocations', value: stats.activeAllocations, color: 'indigo', link: '/admin/allocations' },
    ];

    const colorClasses = {
        blue: 'bg-blue-100 text-blue-600',
        green: 'bg-green-100 text-green-600',
        purple: 'bg-purple-100 text-purple-600',
        yellow: 'bg-yellow-100 text-yellow-600',
        red: 'bg-red-100 text-red-600',
        indigo: 'bg-indigo-100 text-indigo-600',
    };

    if (loading) {
        return (
            <AdminLayout title="Dashboard">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Dashboard">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-secondary-800 mb-2">Welcome to Admin Dashboard</h2>
                <p className="text-secondary-600">Manage your library resources from here</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <Link to={stat.link} key={index}>
                            <Card className="p-6 card-hover">
                                <div className="flex items-center">
                                    <div className={`p-4 rounded-xl ${colorClasses[stat.color]}`}>
                                        <Icon size={28} />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm text-secondary-500">{stat.label}</p>
                                        <p className="text-3xl font-bold text-secondary-800">{stat.value}</p>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <Card>
                <Card.Header>
                    <h3 className="text-lg font-semibold text-secondary-800">Quick Actions</h3>
                </Card.Header>
                <Card.Body>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Link to="/admin/students" className="p-4 bg-secondary-50 rounded-xl text-center hover:bg-secondary-100 transition-colors">
                            <FiUsers className="mx-auto mb-2 text-primary-600" size={24} />
                            <span className="text-sm font-medium text-secondary-700">Manage Students</span>
                        </Link>
                        <Link to="/admin/books" className="p-4 bg-secondary-50 rounded-xl text-center hover:bg-secondary-100 transition-colors">
                            <FiBook className="mx-auto mb-2 text-primary-600" size={24} />
                            <span className="text-sm font-medium text-secondary-700">Manage Books</span>
                        </Link>
                        <Link to="/admin/allocations" className="p-4 bg-secondary-50 rounded-xl text-center hover:bg-secondary-100 transition-colors">
                            <FiGrid className="mx-auto mb-2 text-primary-600" size={24} />
                            <span className="text-sm font-medium text-secondary-700">Allocate Seats</span>
                        </Link>
                        <Link to="/admin/borrow-requests" className="p-4 bg-secondary-50 rounded-xl text-center hover:bg-secondary-100 transition-colors">
                            <FiBookOpen className="mx-auto mb-2 text-primary-600" size={24} />
                            <span className="text-sm font-medium text-secondary-700">Borrow Requests</span>
                        </Link>
                    </div>
                </Card.Body>
            </Card>
        </AdminLayout>
    );
};

export default Dashboard;
