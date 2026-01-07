import { useState, useEffect } from 'react';
import StudentLayout from '../../components/layout/StudentLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { FiBook, FiGrid, FiClock, FiAlertCircle } from 'react-icons/fi';

const Dashboard = () => {
    const { user } = useAuth();
    const [data, setData] = useState({ allocations: [], borrows: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await api.get('/students/me');
            setData(response.data.data);
        } catch (error) {
            console.error('Failed to fetch dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const variants = {
            active: 'success',
            issued: 'info',
            overdue: 'danger',
            requested: 'warning',
            returned: 'gray'
        };
        return <Badge variant={variants[status] || 'gray'}>{status}</Badge>;
    };

    if (loading) {
        return (
            <StudentLayout title="Dashboard">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            </StudentLayout>
        );
    }

    const activeAllocation = data.allocations?.find(a => a.status === 'active');
    const borrowedBooks = data.borrows?.filter(b => ['issued', 'overdue'].includes(b.status)) || [];
    const pendingRequests = data.borrows?.filter(b => b.status === 'requested') || [];

    return (
        <StudentLayout>
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 text-white mb-8">
                <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}! 👋</h1>
                <p className="text-primary-100">Student ID: {user?.studentId}</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 bg-blue-100 rounded-xl">
                            <FiBook className="text-blue-600" size={24} />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-secondary-500">Borrowed Books</p>
                            <p className="text-2xl font-bold text-secondary-800">{borrowedBooks.length}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 bg-green-100 rounded-xl">
                            <FiGrid className="text-green-600" size={24} />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-secondary-500">My Seat</p>
                            <p className="text-2xl font-bold text-secondary-800">
                                {activeAllocation ? activeAllocation.seat?.seatNumber : 'None'}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 bg-yellow-100 rounded-xl">
                            <FiClock className="text-yellow-600" size={24} />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-secondary-500">Pending Requests</p>
                            <p className="text-2xl font-bold text-secondary-800">{pendingRequests.length}</p>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Active Seat Allocation */}
                <Card>
                    <Card.Header>
                        <h2 className="text-lg font-semibold text-secondary-800 flex items-center">
                            <FiGrid className="mr-2" /> My Seat Allocation
                        </h2>
                    </Card.Header>
                    <Card.Body>
                        {activeAllocation ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-center">
                                    <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center">
                                        <span className="text-3xl font-bold text-white">{activeAllocation.seat?.seatNumber}</span>
                                    </div>
                                </div>
                                <div className="text-center">
                                    <p className="text-secondary-600">
                                        <strong>Shift:</strong> {activeAllocation.shift?.name} ({activeAllocation.shift?.startTime} - {activeAllocation.shift?.endTime})
                                    </p>
                                    <p className="text-sm text-secondary-500 mt-1">
                                        Valid: {new Date(activeAllocation.startDate).toLocaleDateString()} - {new Date(activeAllocation.endDate).toLocaleDateString()}
                                    </p>
                                    {getStatusBadge(activeAllocation.status)}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-secondary-500">
                                <FiGrid size={48} className="mx-auto mb-4 text-secondary-300" />
                                <p>No active seat allocation</p>
                                <p className="text-sm">Contact admin for seat assignment</p>
                            </div>
                        )}
                    </Card.Body>
                </Card>

                {/* Borrowed Books */}
                <Card>
                    <Card.Header>
                        <h2 className="text-lg font-semibold text-secondary-800 flex items-center">
                            <FiBook className="mr-2" /> Borrowed Books
                        </h2>
                    </Card.Header>
                    <Card.Body>
                        {borrowedBooks.length > 0 ? (
                            <div className="space-y-3">
                                {borrowedBooks.map((borrow) => (
                                    <div key={borrow._id} className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-secondary-800">{borrow.book?.title}</p>
                                            <p className="text-sm text-secondary-500">Due: {new Date(borrow.dueDate).toLocaleDateString()}</p>
                                        </div>
                                        {getStatusBadge(borrow.status)}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-secondary-500">
                                <FiBook size={48} className="mx-auto mb-4 text-secondary-300" />
                                <p>No books borrowed</p>
                                <p className="text-sm">Browse the catalog to find books</p>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            </div>

            {/* Overdue Warning */}
            {borrowedBooks.some(b => b.status === 'overdue') && (
                <Card className="mt-6 border-red-200 bg-red-50">
                    <Card.Body>
                        <div className="flex items-center text-red-700">
                            <FiAlertCircle size={24} className="mr-3" />
                            <div>
                                <p className="font-semibold">You have overdue books!</p>
                                <p className="text-sm">Please return them to avoid additional fines.</p>
                            </div>
                        </div>
                    </Card.Body>
                </Card>
            )}
        </StudentLayout>
    );
};

export default Dashboard;
