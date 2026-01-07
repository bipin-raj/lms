import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Card from '../../components/ui/Card';
import api from '../../services/api';
import { FiSave, FiBook, FiDollarSign, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Settings = () => {
    const [settings, setSettings] = useState({
        maxBooksPerStudent: 2,
        borrowDurationDays: 14,
        finePerDay: 5,
        renewalAllowed: true,
        maxRenewals: 1
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await api.get('/settings');
            setSettings(prev => ({ ...prev, ...response.data.data }));
        } catch (error) {
            console.error('Failed to fetch settings');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put('/settings', settings);
            toast.success('Settings saved successfully');
        } catch (error) {
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout title="Settings">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Settings">
            <form onSubmit={handleSubmit}>
                <div className="grid gap-6">
                    {/* Book Borrowing Settings */}
                    <Card>
                        <Card.Header>
                            <h3 className="font-semibold text-secondary-800 flex items-center">
                                <FiBook className="mr-2" /> Book Borrowing Rules
                            </h3>
                        </Card.Header>
                        <Card.Body>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                                        Maximum Books per Student
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={settings.maxBooksPerStudent}
                                        onChange={(e) => setSettings({ ...settings, maxBooksPerStudent: parseInt(e.target.value) })}
                                        className="input"
                                    />
                                    <p className="text-sm text-secondary-500 mt-1">Number of books a student can borrow at once</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                                        Borrow Duration (Days)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="90"
                                        value={settings.borrowDurationDays}
                                        onChange={(e) => setSettings({ ...settings, borrowDurationDays: parseInt(e.target.value) })}
                                        className="input"
                                    />
                                    <p className="text-sm text-secondary-500 mt-1">Number of days before a book is due</p>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>

                    {/* Fine Settings */}
                    <Card>
                        <Card.Header>
                            <h3 className="font-semibold text-secondary-800 flex items-center">
                                <FiDollarSign className="mr-2" /> Fine Settings
                            </h3>
                        </Card.Header>
                        <Card.Body>
                            <div className="max-w-md">
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Fine per Day (₹)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={settings.finePerDay}
                                    onChange={(e) => setSettings({ ...settings, finePerDay: parseInt(e.target.value) })}
                                    className="input"
                                />
                                <p className="text-sm text-secondary-500 mt-1">Fine charged for each day a book is overdue</p>
                            </div>
                        </Card.Body>
                    </Card>

                    {/* Renewal Settings */}
                    <Card>
                        <Card.Header>
                            <h3 className="font-semibold text-secondary-800 flex items-center">
                                <FiRefreshCw className="mr-2" /> Renewal Settings
                            </h3>
                        </Card.Header>
                        <Card.Body>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={settings.renewalAllowed}
                                            onChange={(e) => setSettings({ ...settings, renewalAllowed: e.target.checked })}
                                            className="w-5 h-5 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                                        />
                                        <span className="ml-3 text-secondary-700 font-medium">Allow Book Renewals</span>
                                    </label>
                                    <p className="text-sm text-secondary-500 mt-1 ml-8">Enable students to extend borrow period</p>
                                </div>
                                {settings.renewalAllowed && (
                                    <div>
                                        <label className="block text-sm font-medium text-secondary-700 mb-2">
                                            Maximum Renewals
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="5"
                                            value={settings.maxRenewals}
                                            onChange={(e) => setSettings({ ...settings, maxRenewals: parseInt(e.target.value) })}
                                            className="input"
                                        />
                                        <p className="text-sm text-secondary-500 mt-1">Maximum times a book can be renewed</p>
                                    </div>
                                )}
                            </div>
                        </Card.Body>
                    </Card>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn btn-primary flex items-center px-6"
                        >
                            <FiSave className="mr-2" />
                            {saving ? 'Saving...' : 'Save Settings'}
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
};

export default Settings;
