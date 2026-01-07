import { useState, useEffect } from 'react';
import StudentLayout from '../../components/layout/StudentLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiGrid, FiClock, FiCalendar, FiInfo } from 'react-icons/fi';

const MySeat = () => {
    const [allocations, setAllocations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAllocations();
    }, []);

    const fetchAllocations = async () => {
        try {
            const response = await api.get('/allocations/my');
            setAllocations(response.data.data);
        } catch (error) {
            console.error('Failed to fetch allocations');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const variants = {
            active: 'success',
            expired: 'gray',
            cancelled: 'danger'
        };
        return <Badge variant={variants[status]}>{status}</Badge>;
    };

    const activeAllocation = allocations.find(a => a.status === 'active');
    const pastAllocations = allocations.filter(a => a.status !== 'active');

    if (loading) {
        return (
            <StudentLayout title="My Seat">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            </StudentLayout>
        );
    }

    return (
        <StudentLayout title="My Seat">
            {/* Current Allocation */}
            <div className="mb-8">
                <h2 className="text-xl font-semibold text-secondary-800 mb-4">Current Allocation</h2>
                {activeAllocation ? (
                    <Card className="overflow-hidden">
                        <div className="bg-gradient-to-r from-primary-600 to-primary-800 p-8 text-white">
                            <div className="flex flex-col md:flex-row md:items-center justify-between">
                                <div>
                                    <p className="text-primary-200 mb-1">Your Seat Number</p>
                                    <div className="flex items-center">
                                        <span className="text-5xl font-bold">{activeAllocation.seat?.seatNumber}</span>
                                        <Badge variant="success" className="ml-4 bg-green-500 text-white">Active</Badge>
                                    </div>
                                </div>
                                <div className="mt-6 md:mt-0 md:text-right">
                                    <div className="flex items-center md:justify-end text-primary-100 mb-2">
                                        <FiClock className="mr-2" />
                                        <span>{activeAllocation.shift?.name}</span>
                                    </div>
                                    <p className="text-2xl font-semibold">
                                        {activeAllocation.shift?.startTime} - {activeAllocation.shift?.endTime}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <Card.Body>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="flex items-center">
                                    <div className="p-3 bg-green-100 rounded-xl mr-4">
                                        <FiCalendar className="text-green-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-secondary-500">Start Date</p>
                                        <p className="font-semibold text-secondary-800">
                                            {new Date(activeAllocation.startDate).toLocaleDateString('en-IN', {
                                                day: 'numeric', month: 'short', year: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <div className="p-3 bg-red-100 rounded-xl mr-4">
                                        <FiCalendar className="text-red-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-secondary-500">End Date</p>
                                        <p className="font-semibold text-secondary-800">
                                            {new Date(activeAllocation.endDate).toLocaleDateString('en-IN', {
                                                day: 'numeric', month: 'short', year: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <div className="p-3 bg-blue-100 rounded-xl mr-4">
                                        <FiInfo className="text-blue-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-secondary-500">Days Remaining</p>
                                        <p className="font-semibold text-secondary-800">
                                            {Math.max(0, Math.ceil((new Date(activeAllocation.endDate) - new Date()) / (1000 * 60 * 60 * 24)))} days
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                ) : (
                    <Card className="p-12 text-center">
                        <FiGrid size={64} className="mx-auto mb-4 text-secondary-300" />
                        <h3 className="text-xl font-semibold text-secondary-800 mb-2">No Active Seat Allocation</h3>
                        <p className="text-secondary-600 max-w-md mx-auto">
                            You don't have a seat assigned yet. Please contact the library administrator to get a seat allocated for your preferred shift.
                        </p>
                    </Card>
                )}
            </div>

            {/* Past Allocations */}
            {pastAllocations.length > 0 && (
                <div>
                    <h2 className="text-xl font-semibold text-secondary-800 mb-4">Past Allocations</h2>
                    <Card>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-secondary-50 border-b border-secondary-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Seat</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Shift</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Period</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-secondary-100">
                                    {pastAllocations.map((allocation) => (
                                        <tr key={allocation._id}>
                                            <td className="px-6 py-4 font-medium text-secondary-800">{allocation.seat?.seatNumber}</td>
                                            <td className="px-6 py-4 text-secondary-600">
                                                {allocation.shift?.name} ({allocation.shift?.startTime} - {allocation.shift?.endTime})
                                            </td>
                                            <td className="px-6 py-4 text-secondary-600">
                                                {new Date(allocation.startDate).toLocaleDateString()} - {new Date(allocation.endDate).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">{getStatusBadge(allocation.status)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            )}
        </StudentLayout>
    );
};

export default MySeat;
