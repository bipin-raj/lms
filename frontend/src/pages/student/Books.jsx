import { useState, useEffect } from 'react';
import StudentLayout from '../../components/layout/StudentLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { FiSearch, FiBook, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Books = () => {
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [borrowingId, setBorrowingId] = useState(null);

    useEffect(() => {
        fetchBooks();
        fetchCategories();
    }, [search, selectedCategory]);

    const fetchBooks = async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (selectedCategory) params.append('category', selectedCategory);
            params.append('available', 'true');

            const response = await api.get(`/books?${params.toString()}`);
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

    const handleBorrowRequest = async (bookId) => {
        setBorrowingId(bookId);
        try {
            await api.post(`/borrow/request/${bookId}`);
            toast.success('Borrow request sent successfully!');
            fetchBooks();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send request');
        } finally {
            setBorrowingId(null);
        }
    };

    return (
        <StudentLayout title="Browse Books">
            {/* Search and Filter */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by title, author, or ISBN..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                    <div className="relative">
                        <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={20} />
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="pl-10 pr-8 py-2.5 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none bg-white"
                        >
                            <option value="">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Books Grid */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            ) : books.length === 0 ? (
                <Card className="p-12 text-center">
                    <FiBook size={48} className="mx-auto mb-4 text-secondary-300" />
                    <p className="text-secondary-600">No books found</p>
                    <p className="text-sm text-secondary-400">Try adjusting your search criteria</p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {books.map((book) => (
                        <Card key={book._id} className="overflow-hidden card-hover">
                            <div className="h-48 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                                {book.coverImage ? (
                                    <img src={book.coverImage} alt={book.title} className="h-full w-full object-cover" />
                                ) : (
                                    <FiBook size={64} className="text-primary-400" />
                                )}
                            </div>
                            <Card.Body>
                                <Badge variant="purple" className="mb-2">{book.category}</Badge>
                                <h3 className="font-semibold text-secondary-800 line-clamp-1">{book.title}</h3>
                                <p className="text-sm text-secondary-500 mb-2">by {book.author}</p>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-secondary-400">
                                        {book.availableCopies} of {book.totalCopies} available
                                    </span>
                                </div>
                            </Card.Body>
                            <Card.Footer>
                                <button
                                    onClick={() => handleBorrowRequest(book._id)}
                                    disabled={borrowingId === book._id || book.availableCopies < 1}
                                    className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-secondary-300 disabled:cursor-not-allowed"
                                >
                                    {borrowingId === book._id ? 'Requesting...' : 'Request to Borrow'}
                                </button>
                            </Card.Footer>
                        </Card>
                    ))}
                </div>
            )}
        </StudentLayout>
    );
};

export default Books;
