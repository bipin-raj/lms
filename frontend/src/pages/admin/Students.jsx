import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import api from '../../services/api';
import { FiSearch, FiEye, FiUserPlus, FiPhone, FiMail, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [viewModal, setViewModal] = useState(false);
    const [addModal, setAddModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const response = await api.get('/students');
            setStudents(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch students');
        } finally {
            setLoading(false);
        }
    };

    const viewStudent = async (id) => {
        try {
            const response = await api.get(`/students/${id}`);
            setSelectedStudent(response.data.data);
            setViewModal(true);
        } catch (error) {
            toast.error('Failed to fetch student details');
        }
    };

    const handleAddStudent = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const response = await api.post('/students', formData);

            if (response.data.emailSent) {
                toast.success('Student created! Login credentials sent to email.');
            } else {
                toast.success(response.data.message, { duration: 8000 });
            }

            setAddModal(false);
            setFormData({ name: '', email: '', phone: '', address: '' });
            fetchStudents();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create student');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.studentId?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AdminLayout title="Students">
            {/* Header with Search and Add Button */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name, email, or student ID..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                    <button
                        onClick={() => setAddModal(true)}
                        className="btn btn-primary flex items-center justify-center"
                    >
                        <FiUserPlus className="mr-2" /> Add Student
                    </button>
                </div>
            </div>

            {/* Students Table */}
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
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Student ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Phone</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-100">
                                {filteredStudents.map((student) => (
                                    <tr key={student._id} className="hover:bg-secondary-50">
                                        <td className="px-6 py-4 font-medium text-primary-600">{student.studentId}</td>
                                        <td className="px-6 py-4 font-medium text-secondary-800">{student.name}</td>
                                        <td className="px-6 py-4 text-secondary-600">{student.email}</td>
                                        <td className="px-6 py-4 text-secondary-600">{student.phone}</td>
                                        <td className="px-6 py-4">
                                            <Badge variant={student.isActive ? 'success' : 'gray'}>
                                                {student.isActive ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => viewStudent(student._id)}
                                                className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                            >
                                                <FiEye size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Add Student Modal */}
            <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Add New Student" size="md">
                <form onSubmit={handleAddStudent} className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <div className="flex items-start">
                            <FiSend className="text-blue-600 mt-0.5 mr-3" size={20} />
                            <div>
                                <p className="text-blue-800 font-medium">Login credentials will be sent via email</p>
                                <p className="text-blue-600 text-sm mt-1">A random password will be generated and sent to the student's email address.</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Full Name *</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="input"
                            placeholder="Enter student's full name"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Email Address *</label>
                        <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="input"
                            placeholder="student@example.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Phone Number *</label>
                        <input
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="input"
                            placeholder="9876543210"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Address (Optional)</label>
                        <textarea
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            className="input resize-none"
                            rows={2}
                            placeholder="Student's address"
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setAddModal(false)}
                            className="btn btn-secondary flex-1"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn btn-primary flex-1 flex items-center justify-center"
                        >
                            {submitting ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <FiUserPlus className="mr-2" /> Create & Send Credentials
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* View Student Modal */}
            <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title="Student Details" size="lg">
                {selectedStudent && (
                    <div className="space-y-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
                                <span className="text-2xl font-bold text-white">{selectedStudent.student?.name?.charAt(0)}</span>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-secondary-800">{selectedStudent.student?.name}</h3>
                                <p className="text-primary-600">{selectedStudent.student?.studentId}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center">
                                <FiMail className="mr-2 text-secondary-400" />
                                <span>{selectedStudent.student?.email}</span>
                            </div>
                            <div className="flex items-center">
                                <FiPhone className="mr-2 text-secondary-400" />
                                <span>{selectedStudent.student?.phone}</span>
                            </div>
                        </div>

                        {selectedStudent.allocations?.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-secondary-700 mb-2">Seat Allocations</h4>
                                <div className="space-y-2">
                                    {selectedStudent.allocations.map((alloc) => (
                                        <div key={alloc._id} className="p-3 bg-secondary-50 rounded-lg flex justify-between items-center">
                                            <div>
                                                <span className="font-medium">Seat {alloc.seat?.seatNumber}</span>
                                                <span className="text-secondary-500 ml-2">({alloc.shift?.name})</span>
                                            </div>
                                            <Badge variant={alloc.status === 'active' ? 'success' : 'gray'}>{alloc.status}</Badge>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {selectedStudent.borrows?.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-secondary-700 mb-2">Borrow History</h4>
                                <div className="space-y-2">
                                    {selectedStudent.borrows.slice(0, 5).map((borrow) => (
                                        <div key={borrow._id} className="p-3 bg-secondary-50 rounded-lg flex justify-between items-center">
                                            <span>{borrow.book?.title}</span>
                                            <Badge variant={borrow.status === 'overdue' ? 'danger' : 'info'}>{borrow.status}</Badge>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
};

export default Students;
