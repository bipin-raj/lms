import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiGrid } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Seats = () => {
    const [seats, setSeats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState({ open: false, mode: 'single' });
    const [formData, setFormData] = useState({ seatNumber: '', description: '' });
    const [bulkData, setBulkData] = useState({ prefix: 'S', start: 1, end: 10 });

    useEffect(() => {
        fetchSeats();
    }, []);

    const fetchSeats = async () => {
        try {
            const response = await api.get('/seats');
            setSeats(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch seats');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/seats', formData);
            toast.success('Seat created successfully');
            setModal({ open: false, mode: 'single' });
            setFormData({ seatNumber: '', description: '' });
            fetchSeats();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create seat');
        }
    };

    const handleBulkCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/seats/bulk', bulkData);
            toast.success('Seats created successfully');
            setModal({ open: false, mode: 'bulk' });
            fetchSeats();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create seats');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this seat?')) return;
        try {
            await api.delete(`/seats/${id}`);
            toast.success('Seat deleted');
            fetchSeats();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete seat');
        }
    };

    return (
        <AdminLayout title="Seat Management">
            {/* Actions */}
            <div className="flex gap-3 mb-6">
                <button
                    onClick={() => setModal({ open: true, mode: 'single' })}
                    className="btn btn-primary flex items-center"
                >
                    <FiPlus className="mr-2" /> Add Seat
                </button>
                <button
                    onClick={() => setModal({ open: true, mode: 'bulk' })}
                    className="btn btn-secondary flex items-center"
                >
                    <FiGrid className="mr-2" /> Bulk Create
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <Card className="p-4">
                    <p className="text-sm text-secondary-500">Total Seats</p>
                    <p className="text-2xl font-bold text-secondary-800">{seats.length}</p>
                </Card>
                <Card className="p-4">
                    <p className="text-sm text-secondary-500">Active Seats</p>
                    <p className="text-2xl font-bold text-green-600">{seats.filter(s => s.isActive).length}</p>
                </Card>
            </div>

            {/* Seats Grid */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {seats.map((seat) => (
                        <Card key={seat._id} className="p-4 text-center">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center mx-auto mb-2">
                                <span className="font-bold text-primary-700">{seat.seatNumber}</span>
                            </div>
                            <Badge variant={seat.isActive ? 'success' : 'gray'} className="mb-2">
                                {seat.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                            <div className="flex justify-center gap-2">
                                <button
                                    onClick={() => handleDelete(seat._id)}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                                >
                                    <FiTrash2 size={16} />
                                </button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Add Single Seat Modal */}
            <Modal isOpen={modal.open && modal.mode === 'single'} onClose={() => setModal({ open: false, mode: 'single' })} title="Add New Seat">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Seat Number</label>
                        <input
                            type="text"
                            required
                            value={formData.seatNumber}
                            onChange={(e) => setFormData({ ...formData, seatNumber: e.target.value })}
                            className="input"
                            placeholder="e.g., S01, A1, etc."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Description (Optional)</label>
                        <input
                            type="text"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="input"
                            placeholder="Near window, corner seat, etc."
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={() => setModal({ open: false, mode: 'single' })} className="btn btn-secondary flex-1">Cancel</button>
                        <button type="submit" className="btn btn-primary flex-1">Create Seat</button>
                    </div>
                </form>
            </Modal>

            {/* Bulk Create Modal */}
            <Modal isOpen={modal.open && modal.mode === 'bulk'} onClose={() => setModal({ open: false, mode: 'bulk' })} title="Bulk Create Seats">
                <form onSubmit={handleBulkCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Prefix</label>
                        <input
                            type="text"
                            required
                            value={bulkData.prefix}
                            onChange={(e) => setBulkData({ ...bulkData, prefix: e.target.value })}
                            className="input"
                            placeholder="S, A, B, etc."
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Start Number</label>
                            <input
                                type="number"
                                required
                                min="1"
                                value={bulkData.start}
                                onChange={(e) => setBulkData({ ...bulkData, start: parseInt(e.target.value) })}
                                className="input"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">End Number</label>
                            <input
                                type="number"
                                required
                                min="1"
                                value={bulkData.end}
                                onChange={(e) => setBulkData({ ...bulkData, end: parseInt(e.target.value) })}
                                className="input"
                            />
                        </div>
                    </div>
                    <p className="text-sm text-secondary-500">
                        This will create seats: {bulkData.prefix}{String(bulkData.start).padStart(2, '0')} to {bulkData.prefix}{String(bulkData.end).padStart(2, '0')}
                    </p>
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={() => setModal({ open: false, mode: 'bulk' })} className="btn btn-secondary flex-1">Cancel</button>
                        <button type="submit" className="btn btn-primary flex-1">Create Seats</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
};

export default Seats;
