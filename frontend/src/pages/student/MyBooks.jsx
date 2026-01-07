import { useState, useEffect } from 'react';
import StudentLayout from '../../components/layout/StudentLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiBook, FiCalendar, FiRefreshCw, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const MyBooks = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [renewingId, setRenewingId] = useState(null);

    useEffect(() => {
        fetchMyBooks();
    }, []);

    const fetchMyBooks = async () => {
        try {
            const response = await api.get('/borrow/my-books');
            setRecords(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch your books');
        } finally {
            setLoading(false);
        }
    };

    const handleRenew = async (recordId) => {
        setRenewingId(recordId);
        try {
            await api.put(`/borrow/renew/${recordId}`);
            toast.success('Book renewed successfully!');
            fetchMyBooks();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to renew');
        } finally {
            setRenewingId(null);
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            requested: { variant: 'warning', label: 'Requested' },
            issued: { variant: 'info', label: 'Issued' },
            overdue: { variant: 'danger', label: 'Overdue' },
            returned: { variant: 'success', label: 'Returned' },
            rejected: { variant: 'gray', label: 'Rejected' }
        };
        const { variant, label } = config[status] || { variant: 'gray', label: status };
        return <Badge variant={variant}>{label}</Badge>;
    };

    const activeRecords = records.filter(r => ['requested', 'issued', 'overdue'].includes(r.status));
    const historyRecords = records.filter(r => ['returned', 'rejected'].includes(r.status));

    if (loading) {
        return (
            <StudentLayout title="My Books">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            </StudentLayout>
        );
    }

    return (
        <StudentLayout title="My Books">
            {/* Active Books */}
            <div className="mb-8">
                <h2 className="text-xl font-semibold text-secondary-800 mb-4">Active Borrows</h2>
                {activeRecords.length === 0 ? (
                    <Card className="p-8 text-center">
                        <FiBook size={48} className="mx-auto mb-4 text-secondary-300" />
                        <p className="text-secondary-600">No active borrows</p>
                    </Card>
                ) : (
                    <div className="grid gap-4">
                        {activeRecords.map((record) => (
                            <Card key={record._id} className={record.status === 'overdue' ? 'border-red-200 bg-red-50' : ''}>
                                <Card.Body>
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex items-start space-x-4">
                                            <div className="w-16 h-20 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <FiBook size={24} className="text-primary-500" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-secondary-800">{record.book?.title}</h3>
                                                <p className="text-sm text-secondary-500">by {record.book?.author}</p>
                                                <div className="flex items-center gap-4 mt-2 text-sm text-secondary-600">
                                                    {record.issueDate && (
                                                        <span className="flex items-center">
                                                            <FiCalendar className="mr-1" />
                                                            Issued: {new Date(record.issueDate).toLocaleDateString()}
                                                        </span>
                                                    )}
                                                    {record.dueDate && (
                                                        <span className={`flex items-center ${record.status === 'overdue' ? 'text-red-600 font-medium' : ''}`}>
                                                            <FiCalendar className="mr-1" />
                                                            Due: {new Date(record.dueDate).toLocaleDateString()}
                                                        </span>
                                                    )}
                                                </div>
                                                {record.status === 'overdue' && record.fineAmount > 0 && (
                                                    <div className="flex items-center mt-2 text-red-600">
                                                        <FiAlertTriangle className="mr-1" />
                                                        Fine: ₹{record.fineAmount}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {getStatusBadge(record.status)}
                                            {record.status === 'issued' && record.renewalCount < 1 && (
                                                <button
                                                    onClick={() => handleRenew(record._id)}
                                                    disabled={renewingId === record._id}
                                                    className="flex items-center px-4 py-2 text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 transition-colors disabled:opacity-50"
                                                >
                                                    <FiRefreshCw className={`mr-1 ${renewingId === record._id ? 'animate-spin' : ''}`} />
                                                    Renew
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </Card.Body>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* History */}
            {historyRecords.length > 0 && (
                <div>
                    <h2 className="text-xl font-semibold text-secondary-800 mb-4">History</h2>
                    <Card>
                        <div className="divide-y divide-secondary-100">
                            {historyRecords.slice(0, 10).map((record) => (
                                <div key={record._id} className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-secondary-800">{record.book?.title}</p>
                                        <p className="text-sm text-secondary-500">
                                            {record.returnDate ? `Returned: ${new Date(record.returnDate).toLocaleDateString()}` : 'N/A'}
                                        </p>
                                    </div>
                                    {getStatusBadge(record.status)}
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            )}
        </StudentLayout>
    );
};

export default MyBooks;
