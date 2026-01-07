import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiPlus, FiX, FiGrid, FiUser, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Allocations = () => {
    const [allocations, setAllocations] = useState([]);
    const [students, setStudents] = useState([]);
    const [seats, setSeats] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [formData, setFormData] = useState({
        studentId: '', seatId: '', shiftId: '', startDate: '', endDate: ''
    });
    const [selectedShift, setSelectedShift] = useState('');
    const [availability, setAvailability] = useState({ seats: [], summary: {} });

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedShift) {
            fetchAvailability(selectedShift);
        }
    }, [selectedShift]);

    const fetchData = async () => {
        try {
            const [allocRes, studentsRes, seatsRes, shiftsRes] = await Promise.all([
                api.get('/allocations'),
                api.get('/students'),
                api.get('/seats'),
                api.get('/shifts')
            ]);
            setAllocations(allocRes.data.data);
            setStudents(studentsRes.data.data);
            setSeats(seatsRes.data.data);
            setShifts(shiftsRes.data.data);
        } catch (error) {
            toast.error('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    const fetchAvailability = async (shiftId) => {
        try {
            const response = await api.get(`/allocations/availability?shiftId=${shiftId}`);
            setAvailability(response.data.data);
        } catch (error) {
            console.error('Failed to fetch availability');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/allocations', formData);
            toast.success('Allocation created');
            setModal(false);
            setFormData({ studentId: '', seatId: '', shiftId: '', startDate: '', endDate: '' });
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create allocation');
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this allocation?')) return;
        try {
            await api.put(`/allocations/${id}/cancel`);
            toast.success('Allocation cancelled');
            fetchData();
        } catch (error) {
            toast.error('Failed to cancel allocation');
        }
    };

    const activeAllocations = allocations.filter(a => a.status === 'active');

    return (
        <AdminLayout title="Seat Allocations">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <select
                        value={selectedShift}
                        onChange={(e) => setSelectedShift(e.target.value)}
                        className="px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                        <option value="">Select Shift to View Availability</option>
                        {shifts.map(shift => (
                            <option key={shift._id} value={shift._id}>{shift.name} ({shift.startTime} - {shift.endTime})</option>
                        ))}
                    </select>
                    {selectedShift && (
                        <div className="flex gap-3 text-sm">
                            <span className="text-green-600">Available: {availability.summary.available || 0}</span>
                            <span className="text-red-600">Occupied: {availability.summary.occupied || 0}</span>
                        </div>
                    )}
                </div>
                <button onClick={() => setModal(true)} className="btn btn-primary flex items-center">
                    <FiPlus className="mr-2" /> New Allocation
                </button>
            </div>

            {/* Seat Grid */}
            {selectedShift && (
                <Card className="mb-6">
                    <Card.Header>
                        <h3 className="font-semibold text-secondary-800">Seat Availability</h3>
                    </Card.Header>
                    <Card.Body>
                        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                            {availability.seats?.map((seat) => (
                                <div
                                    key={seat._id}
                                    className={`p-3 rounded-lg text-center text-sm font-medium ${seat.isAvailable
                                            ? 'bg-green-100 text-green-800 cursor-pointer hover:bg-green-200'
                                            : 'bg-red-100 text-red-800'
                                        }`}
                                    onClick={() => {
                                        if (seat.isAvailable) {
                                            setFormData({ ...formData, seatId: seat._id, shiftId: selectedShift });
                                            setModal(true);
                                        }
                                    }}
                                >
                                    {seat.seatNumber}
                                </div>
                            ))}
                        </div>
                    </Card.Body>
                </Card>
            )}

            {/* Active Allocations Table */}
            <Card>
                <Card.Header>
                    <h3 className="font-semibold text-secondary-800">Active Allocations ({activeAllocations.length})</h3>
                </Card.Header>
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-secondary-50 border-b border-secondary-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Student</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Seat</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Shift</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Period</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-100">
                                {activeAllocations.map((alloc) => (
                                    <tr key={alloc._id} className="hover:bg-secondary-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <FiUser className="mr-2 text-secondary-400" />
                                                <div>
                                                    <p className="font-medium text-secondary-800">{alloc.student?.name}</p>
                                                    <p className="text-sm text-secondary-500">{alloc.student?.studentId}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <FiGrid className="mr-2 text-primary-500" />
                                                <span className="font-bold text-primary-600">{alloc.seat?.seatNumber}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <FiClock className="mr-2 text-secondary-400" />
                                                <span>{alloc.shift?.name} ({alloc.shift?.startTime} - {alloc.shift?.endTime})</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-secondary-600">
                                            {new Date(alloc.startDate).toLocaleDateString()} - {new Date(alloc.endDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant="success">{alloc.status}</Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleCancel(alloc._id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Cancel Allocation"
                                            >
                                                <FiX size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Create Allocation Modal */}
            <Modal isOpen={modal} onClose={() => setModal(false)} title="Create Seat Allocation" size="md">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Student</label>
                        <select
                            required
                            value={formData.studentId}
                            onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                            className="input"
                        >
                            <option value="">Select Student</option>
                            {students.map(s => (
                                <option key={s._id} value={s._id}>{s.name} ({s.studentId})</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Seat</label>
                            <select
                                required
                                value={formData.seatId}
                                onChange={(e) => setFormData({ ...formData, seatId: e.target.value })}
                                className="input"
                            >
                                <option value="">Select Seat</option>
                                {seats.map(s => (
                                    <option key={s._id} value={s._id}>{s.seatNumber}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Shift</label>
                            <select
                                required
                                value={formData.shiftId}
                                onChange={(e) => setFormData({ ...formData, shiftId: e.target.value })}
                                className="input"
                            >
                                <option value="">Select Shift</option>
                                {shifts.map(s => (
                                    <option key={s._id} value={s._id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Start Date</label>
                            <input type="date" required value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className="input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">End Date</label>
                            <input type="date" required value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className="input" />
                        </div>
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={() => setModal(false)} className="btn btn-secondary flex-1">Cancel</button>
                        <button type="submit" className="btn btn-primary flex-1">Create Allocation</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
};

export default Allocations;
