import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiCheck, FiX, FiRotateCw, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const BorrowRequests = () => {
    const [records, setRecords] = useState([]);
    const [filter, setFilter] = useState('requested');
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);

    useEffect(() => {
        fetchRecords();
    }, [filter]);

    const fetchRecords = async () => {
        setLoading(true);
        try {
            const endpoint = filter === 'overdue' ? '/borrow/overdue' : `/borrow/requests?status=${filter}`;
            const response = await api.get(endpoint);
            setRecords(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch records');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        setProcessing(id);
        try {
            await api.put(`/borrow/approve/${id}`);
            toast.success('Request approved');
            fetchRecords();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to approve');
        } finally {
            setProcessing(null);
        }
    };

    const handleReject = async (id) => {
        const reason = window.prompt('Reason for rejection (optional):');
        setProcessing(id);
        try {
            await api.put(`/borrow/reject/${id}`, { reason });
            toast.success('Request rejected');
            fetchRecords();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reject');
        } finally {
            setProcessing(null);
        }
    };

    const handleReturn = async (id, hasFine) => {
        let finePaid = false;
        if (hasFine) {
            finePaid = window.confirm('Has the fine been paid?');
        }
        setProcessing(id);
        try {
            await api.put(`/borrow/return/${id}`, { finePaid });
            toast.success('Book returned successfully');
            fetchRecords();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to return');
        } finally {
            setProcessing(null);
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            requested: { variant: 'warning', label: 'Pending' },
            issued: { variant: 'info', label: 'Issued' },
            overdue: { variant: 'danger', label: 'Overdue' },
            returned: { variant: 'success', label: 'Returned' },
            rejected: { variant: 'gray', label: 'Rejected' }
        };
        const { variant, label } = config[status] || { variant: 'gray', label: status };
        return <Badge variant={variant}>{label}</Badge>;
    };

    const tabs = [
        { key: 'requested', label: 'Pending Requests' },
        { key: 'issued', label: 'Issued Books' },
        { key: 'overdue', label: 'Overdue' },
        { key: 'returned', label: 'Returned' }
    ];

    return (
        <AdminLayout title="Borrow Requests">
            {/* Tabs */}
            <div className="flex space-x-1 bg-secondary-100 p-1 rounded-xl mb-6 overflow-x-auto">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setFilter(tab.key)}
                        className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${filter === tab.key ? 'bg-white text-primary-600 shadow-sm' : 'text-secondary-600 hover:text-secondary-800'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Records */}
            <Card>
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                    </div>
                ) : records.length === 0 ? (
                    <div className="text-center py-12 text-secondary-500">
                        <p>No records found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-secondary-50 border-b border-secondary-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Student</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Book</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Dates</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Status</th>
                                    {filter === 'overdue' && <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Fine</th>}
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-100">
                                {records.map((record) => (
                                    <tr key={record._id} className={record.status === 'overdue' ? 'bg-red-50' : 'hover:bg-secondary-50'}>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-secondary-800">{record.student?.name}</p>
                                                <p className="text-sm text-secondary-500">{record.student?.studentId}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-secondary-800">{record.book?.title}</p>
                                                <p className="text-sm text-secondary-500">{record.book?.author}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-secondary-600">
                                            {record.issueDate && <p>Issued: {new Date(record.issueDate).toLocaleDateString()}</p>}
                                            {record.dueDate && <p>Due: {new Date(record.dueDate).toLocaleDateString()}</p>}
                                            {!record.issueDate && <p>Requested: {new Date(record.createdAt).toLocaleDateString()}</p>}
                                        </td>
                                        <td className="px-6 py-4">{getStatusBadge(record.status)}</td>
                                        {filter === 'overdue' && (
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-red-600">
                                                    <FiAlertTriangle className="mr-1" />
                                                    ₹{record.calculatedFine || record.fineAmount}
                                                </div>
                                            </td>
                                        )}
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                {record.status === 'requested' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleApprove(record._id)}
                                                            disabled={processing === record._id}
                                                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                                                            title="Approve"
                                                        >
                                                            <FiCheck size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleReject(record._id)}
                                                            disabled={processing === record._id}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                                            title="Reject"
                                                        >
                                                            <FiX size={18} />
                                                        </button>
                                                    </>
                                                )}
                                                {['issued', 'overdue'].includes(record.status) && (
                                                    <button
                                                        onClick={() => handleReturn(record._id, record.status === 'overdue')}
                                                        disabled={processing === record._id}
                                                        className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors disabled:opacity-50"
                                                        title="Mark as Returned"
                                                    >
                                                        <FiRotateCw size={18} />
                                                    </button>
                                                )}
                                            </div>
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

export default BorrowRequests;
