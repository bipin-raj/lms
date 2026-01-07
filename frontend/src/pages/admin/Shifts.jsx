import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Shifts = () => {
    const [shifts, setShifts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({ name: '', startTime: '', endTime: '' });

    useEffect(() => {
        fetchShifts();
    }, []);

    const fetchShifts = async () => {
        try {
            const response = await api.get('/shifts');
            setShifts(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch shifts');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api.put(`/shifts/${editId}`, formData);
                toast.success('Shift updated');
            } else {
                await api.post('/shifts', formData);
                toast.success('Shift created');
            }
            setModal(false);
            setEditId(null);
            setFormData({ name: '', startTime: '', endTime: '' });
            fetchShifts();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save shift');
        }
    };

    const handleEdit = (shift) => {
        setEditId(shift._id);
        setFormData({ name: shift.name, startTime: shift.startTime, endTime: shift.endTime });
        setModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this shift?')) return;
        try {
            await api.delete(`/shifts/${id}`);
            toast.success('Shift deleted');
            fetchShifts();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete shift');
        }
    };

    return (
        <AdminLayout title="Shift Management">
            <div className="flex justify-between items-center mb-6">
                <p className="text-secondary-600">Manage 4-hour study shifts</p>
                <button onClick={() => setModal(true)} className="btn btn-primary flex items-center">
                    <FiPlus className="mr-2" /> Add Shift
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {shifts.map((shift) => (
                        <Card key={shift._id} className="overflow-hidden">
                            <div className="bg-gradient-to-r from-primary-600 to-primary-800 p-4 text-white">
                                <div className="flex items-center justify-between">
                                    <FiClock size={24} />
                                    <Badge variant="success" className="bg-white/20 text-white">Active</Badge>
                                </div>
                                <h3 className="text-xl font-bold mt-4">{shift.name}</h3>
                            </div>
                            <Card.Body>
                                <div className="text-center">
                                    <p className="text-3xl font-bold text-secondary-800">
                                        {shift.startTime} - {shift.endTime}
                                    </p>
                                    <p className="text-sm text-secondary-500 mt-2">4 Hours</p>
                                </div>
                            </Card.Body>
                            <Card.Footer className="flex justify-end gap-2">
                                <button
                                    onClick={() => handleEdit(shift)}
                                    className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                >
                                    <FiEdit2 size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(shift._id)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <FiTrash2 size={18} />
                                </button>
                            </Card.Footer>
                        </Card>
                    ))}
                </div>
            )}

            {/* Add/Edit Modal */}
            <Modal isOpen={modal} onClose={() => { setModal(false); setEditId(null); setFormData({ name: '', startTime: '', endTime: '' }); }} title={editId ? 'Edit Shift' : 'Add New Shift'}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Shift Name</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="input"
                            placeholder="e.g., Morning, Afternoon"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Start Time</label>
                            <input
                                type="time"
                                required
                                value={formData.startTime}
                                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                className="input"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">End Time</label>
                            <input
                                type="time"
                                required
                                value={formData.endTime}
                                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                className="input"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={() => { setModal(false); setEditId(null); }} className="btn btn-secondary flex-1">Cancel</button>
                        <button type="submit" className="btn btn-primary flex-1">{editId ? 'Update' : 'Create'}</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
};

export default Shifts;
