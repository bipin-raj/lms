import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiDollarSign, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        fetchPayments();
    }, [filter]);

    const fetchPayments = async () => {
        try {
            const params = filter ? `?status=${filter}` : '';
            const response = await api.get(`/payments${params}`);
            setPayments(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch payments');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            pending: 'warning',
            completed: 'success',
            failed: 'danger'
        };
        return <Badge variant={config[status] || 'gray'}>{status}</Badge>;
    };

    const totalCompleted = payments
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);

    return (
        <AdminLayout title="Payments">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card className="p-6 bg-gradient-to-br from-green-500 to-green-700 text-white">
                    <div className="flex items-center">
                        <FiDollarSign size={32} className="mr-4" />
                        <div>
                            <p className="text-green-100 text-sm">Total Collected</p>
                            <p className="text-3xl font-bold">₹{totalCompleted.toLocaleString()}</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-6">
                    <p className="text-sm text-secondary-500">Total Transactions</p>
                    <p className="text-2xl font-bold text-secondary-800">{payments.length}</p>
                </Card>
                <Card className="p-6">
                    <p className="text-sm text-secondary-500">Pending Payments</p>
                    <p className="text-2xl font-bold text-yellow-600">{payments.filter(p => p.status === 'pending').length}</p>
                </Card>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-4 mb-6">
                <FiFilter className="text-secondary-400" />
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                    <option value="">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                </select>
            </div>

            {/* Payments Table */}
            <Card>
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-secondary-50 border-b border-secondary-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Student</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Method</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-100">
                                {payments.map((payment) => (
                                    <tr key={payment._id} className="hover:bg-secondary-50">
                                        <td className="px-6 py-4 text-secondary-600">
                                            {new Date(payment.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-secondary-800">{payment.student?.name}</p>
                                            <p className="text-sm text-secondary-500">{payment.student?.studentId}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant="info">{payment.paymentType?.replace('_', ' ')}</Badge>
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-secondary-800">
                                            ₹{payment.amount.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-secondary-600 capitalize">
                                            {payment.paymentMethod}
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(payment.status)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </AdminLayout>
    );
};

export default Payments;
