import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiBook } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Books = () => {
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        title: '', author: '', category: '', isbn: '', description: '', totalCopies: 1
    });

    useEffect(() => {
        fetchBooks();
        fetchCategories();
    }, [search]);

    const fetchBooks = async () => {
        try {
            const params = search ? `?search=${search}` : '';
            const response = await api.get(`/books${params}`);
            setBooks(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch books');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await api.get('/books/categories');
            setCategories(response.data.data);
        } catch (error) {
            console.error('Failed to fetch categories');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api.put(`/books/${editId}`, formData);
                toast.success('Book updated');
            } else {
                await api.post('/books', formData);
                toast.success('Book added');
            }
            resetForm();
            fetchBooks();
            fetchCategories();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save book');
        }
    };

    const handleEdit = (book) => {
        setEditId(book._id);
        setFormData({
            title: book.title, author: book.author, category: book.category,
            isbn: book.isbn || '', description: book.description || '', totalCopies: book.totalCopies
        });
        setModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this book?')) return;
        try {
            await api.delete(`/books/${id}`);
            toast.success('Book deleted');
            fetchBooks();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete book');
        }
    };

    const resetForm = () => {
        setModal(false);
        setEditId(null);
        setFormData({ title: '', author: '', category: '', isbn: '', description: '', totalCopies: 1 });
    };

    return (
        <AdminLayout title="Book Management">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search books..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                </div>
                <button onClick={() => setModal(true)} className="btn btn-primary flex items-center">
                    <FiPlus className="mr-2" /> Add Book
                </button>
            </div>

            {/* Books Table */}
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
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Book ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Title</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Author</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Copies</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-100">
                                {books.map((book) => (
                                    <tr key={book._id} className="hover:bg-secondary-50">
                                        <td className="px-6 py-4 font-medium text-primary-600">{book.bookId}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div className="w-10 h-12 bg-primary-100 rounded flex items-center justify-center mr-3">
                                                    <FiBook className="text-primary-600" />
                                                </div>
                                                <span className="font-medium text-secondary-800">{book.title}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-secondary-600">{book.author}</td>
                                        <td className="px-6 py-4"><Badge variant="purple">{book.category}</Badge></td>
                                        <td className="px-6 py-4">
                                            <span className="text-secondary-800">{book.availableCopies}</span>
                                            <span className="text-secondary-400">/{book.totalCopies}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                <button onClick={() => handleEdit(book)} className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg">
                                                    <FiEdit2 size={18} />
                                                </button>
                                                <button onClick={() => handleDelete(book._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                                                    <FiTrash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Add/Edit Modal */}
            <Modal isOpen={modal} onClose={resetForm} title={editId ? 'Edit Book' : 'Add New Book'} size="lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Title</label>
                            <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Author</label>
                            <input type="text" required value={formData.author} onChange={(e) => setFormData({ ...formData, author: e.target.value })} className="input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Category</label>
                            <input type="text" required value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="input" list="categories" placeholder="e.g., Fiction, Science" />
                            <datalist id="categories">
                                {categories.map(cat => <option key={cat} value={cat} />)}
                            </datalist>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">ISBN</label>
                            <input type="text" value={formData.isbn} onChange={(e) => setFormData({ ...formData, isbn: e.target.value })} className="input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Total Copies</label>
                            <input type="number" min="1" required value={formData.totalCopies} onChange={(e) => setFormData({ ...formData, totalCopies: parseInt(e.target.value) })} className="input" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-secondary-700 mb-1">Description</label>
                            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="input resize-none" rows={3} />
                        </div>
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={resetForm} className="btn btn-secondary flex-1">Cancel</button>
                        <button type="submit" className="btn btn-primary flex-1">{editId ? 'Update' : 'Add Book'}</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
};

export default Books;
