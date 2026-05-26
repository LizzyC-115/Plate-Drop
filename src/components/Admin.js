import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  ArrowLeft,
  Download,
  Users,
  TrendingUp,
  RefreshCw,
  Send,
  Mail
} from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

function Admin() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [adminSecret, setAdminSecret] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const usersSnapshot = await getDocs(collection(db, 'users'));
      const allUsers = usersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      let allMatches = [];

      try {
        const matchesSnapshot = await getDocs(collection(db, 'matches_current'));
        allMatches = matchesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
      } catch (error) {
        console.warn('No matches_current collection yet:', error);
      }

      setUsers(allUsers);
      setMatches(allMatches);
    } catch (error) {
      console.error('Error loading admin data:', error);
      setActionMessage(`Error loading data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) return '';

    if (value && typeof value.toDate === 'function') {
      return value.toDate().toISOString();
    }

    if (value instanceof Date) {
      return value.toISOString();
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  };

  const exportToCSV = () => {
    if (users.length === 0) return;

    const headers = Array.from(
      new Set(users.flatMap((user) => Object.keys(user)))
    ).filter((key) => key !== 'id');

    const csvContent = [
      headers.join(','),
      ...users.map((user) =>
        headers
          .map((header) => {
            const value = formatValue(user[header]);
            return `"${value.replace(/"/g, '""')}"`;
          })
          .join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = `plate-drop-users-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();

    window.URL.revokeObjectURL(url);
  };

  const callAdminApi = async (path, body = {}) => {
    if (!adminSecret.trim()) {
      alert('Paste your ADMIN_SECRET first.');
      return;
    }

    try {
      setActionLoading(true);
      setActionMessage('');

      const response = await fetch(path, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSecret.trim()}`
        },
        body: JSON.stringify(body)
      });

      const fallback = response.clone();
      let data;

      try {
        data = await response.json();
      } catch (_) {
        const text = await fallback.text();
        throw new Error(`HTTP ${response.status}: ${text}`);
      }

      if (!response.ok) {
        throw new Error(data.error || `Request failed (status ${response.status})`);
      }

      setActionMessage(JSON.stringify(data, null, 2));
      await loadData();
    } catch (error) {
      console.error(error);
      setActionMessage(`Error: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const recomputeMatches = () => {
    callAdminApi('/api/recompute-matches');
  };

  const sendTestEmail = () => {
    if (!testEmail.trim()) {
      alert('Enter a test email first.');
      return;
    }

    callAdminApi('/api/test-email', {
      to: testEmail.trim()
    });
  };

  const releaseMatchesNow = () => {
    const confirmed = window.confirm(
      'This will send real match emails now. Are you sure?'
    );

    if (!confirmed) return;

    callAdminApi('/api/release-matches', {
      force: true
    });
  };

  const releasedCount = matches.filter((match) => match.released).length;

  return (
    <div className="min-h-screen">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-gray-700 hover:text-cardinal transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>

            <div className="flex items-center space-x-2">
              <Heart className="w-6 h-6 text-cardinal" fill="currentColor" />
              <h1 className="text-xl font-bold text-cardinal">
                Admin Dashboard
              </h1>
            </div>

            <button
              onClick={exportToCSV}
              className="flex items-center space-x-2 bg-cardinal text-white px-4 py-2 rounded-lg hover:bg-cardinal-dark transition"
            >
              <Download className="w-5 h-5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cardinal mx-auto" />
            <p className="mt-4 text-gray-600">Loading data...</p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Admin Actions
              </h2>

              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <input
                  type="password"
                  value={adminSecret}
                  onChange={(event) => setAdminSecret(event.target.value)}
                  placeholder="ADMIN_SECRET"
                  className="px-4 py-3 border border-gray-300 rounded-lg"
                />

                <input
                  type="email"
                  value={testEmail}
                  onChange={(event) => setTestEmail(event.target.value)}
                  placeholder="your-email@stanford.edu"
                  className="px-4 py-3 border border-gray-300 rounded-lg"
                />

                <button
                  onClick={sendTestEmail}
                  disabled={actionLoading}
                  className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                  <Mail className="w-5 h-5" />
                  <span>Send Test Email</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={recomputeMatches}
                  disabled={actionLoading}
                  className="flex items-center space-x-2 bg-gray-900 text-white px-4 py-3 rounded-lg hover:bg-black transition disabled:opacity-50"
                >
                  <RefreshCw className="w-5 h-5" />
                  <span>Recompute Matches</span>
                </button>

                <button
                  onClick={releaseMatchesNow}
                  disabled={actionLoading}
                  className="flex items-center space-x-2 bg-cardinal text-white px-4 py-3 rounded-lg hover:bg-cardinal-dark transition disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                  <span>Release Matches Now</span>
                </button>

                <button
                  onClick={loadData}
                  disabled={actionLoading}
                  className="px-4 py-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Refresh Dashboard
                </button>
              </div>

              {actionMessage && (
                <pre className="mt-4 bg-gray-900 text-green-200 p-4 rounded-lg text-xs overflow-x-auto whitespace-pre-wrap">
                  {actionMessage}
                </pre>
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <Users className="w-10 h-10 text-cardinal" />
                  <span className="text-4xl font-bold text-cardinal">
                    {users.length}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Total Users
                </h3>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="w-10 h-10 text-green-600" />
                  <span className="text-4xl font-bold text-green-600">
                    {matches.length}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Match Docs
                </h3>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <Heart className="w-10 h-10 text-pink-600" fill="currentColor" />
                  <span className="text-4xl font-bold text-pink-600">
                    {releasedCount}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Emails Released
                </h3>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 mb-12">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Current Matches
              </h3>

              {matches.length === 0 ? (
                <p className="text-gray-500">
                  No matches have been generated yet. Click “Recompute Matches.”
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Person
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Matches
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Released
                        </th>
                      </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">
                      {matches.map((match) => (
                        <tr key={match.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="font-medium text-gray-900">
                              {match.name}
                            </div>
                            <div className="text-gray-500">{match.email}</div>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {match.groupType}
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-500">
                            {(match.matches || [])
                              .map((matchedUser) => matchedUser.name)
                              .join(', ')}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {match.released ? 'Yes' : 'No'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                All Users
              </h3>

              {users.length === 0 ? (
                <p className="text-gray-500">No profiles submitted yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {[
                          'Name',
                          'Email',
                          'Year',
                          'Ideal Date',
                          'Hangout',
                          'Weekend'
                        ].map((header) => (
                          <th
                            key={header}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {user.name}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.email}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.year}
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-500">
                            {user.idealDate}
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-500">
                            {user.preferredHangout}
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-500">
                            {user.weekendActivity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Admin;