import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import StudentDashboard from './pages/student/Dashboard';
import StudentBooks from './pages/student/Books';
import StudentMyBooks from './pages/student/MyBooks';
import StudentMySeat from './pages/student/MySeat';
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminSeats from './pages/admin/Seats';
import AdminShifts from './pages/admin/Shifts';
import AdminBooks from './pages/admin/Books';
import AdminBorrowRequests from './pages/admin/BorrowRequests';
import AdminAllocations from './pages/admin/Allocations';
import AdminPayments from './pages/admin/Payments';
import AdminSettings from './pages/admin/Settings';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
    }

    return children;
};

function App() {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-secondary-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={isAuthenticated ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Login />} />

            {/* Student Routes */}
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/books" element={<ProtectedRoute allowedRoles={['student']}><StudentBooks /></ProtectedRoute>} />
            <Route path="/my-books" element={<ProtectedRoute allowedRoles={['student']}><StudentMyBooks /></ProtectedRoute>} />
            <Route path="/my-seat" element={<ProtectedRoute allowedRoles={['student']}><StudentMySeat /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><AdminStudents /></ProtectedRoute>} />
            <Route path="/admin/seats" element={<ProtectedRoute allowedRoles={['admin']}><AdminSeats /></ProtectedRoute>} />
            <Route path="/admin/shifts" element={<ProtectedRoute allowedRoles={['admin']}><AdminShifts /></ProtectedRoute>} />
            <Route path="/admin/books" element={<ProtectedRoute allowedRoles={['admin']}><AdminBooks /></ProtectedRoute>} />
            <Route path="/admin/borrow-requests" element={<ProtectedRoute allowedRoles={['admin']}><AdminBorrowRequests /></ProtectedRoute>} />
            <Route path="/admin/allocations" element={<ProtectedRoute allowedRoles={['admin']}><AdminAllocations /></ProtectedRoute>} />
            <Route path="/admin/payments" element={<ProtectedRoute allowedRoles={['admin']}><AdminPayments /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettings /></ProtectedRoute>} />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
