import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, Download, Users, TrendingUp } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

function Admin() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      const snapshot = await getDocs(usersRef);
      const allUsers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(allUsers);

      const statistics = calculateStats(allUsers);
      setStats(statistics);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const calculateStats = (users) => {
    const stats = {
      totalUsers: users.length,
      yearDistribution: {},
      topicDistribution: {},
      teachingStyleDistribution: {},
      hangoutDistribution: {}
    };

    users.forEach(user => {
      stats.yearDistribution[user.year] = (stats.yearDistribution[user.year] || 0) + 1;
      stats.topicDistribution[user.favoriteCS106BTopic] = (stats.topicDistribution[user.favoriteCS106BTopic] || 0) + 1;
      stats.teachingStyleDistribution[user.teachingStyle] = (stats.teachingStyleDistribution[user.teachingStyle] || 0) + 1;
      stats.hangoutDistribution[user.preferredHangout] = (stats.hangoutDistribution[user.preferredHangout] || 0) + 1;
    });

    return stats;
  };

  const exportToCSV = () => {
    if (users.length === 0) return;

    const headers = Object.keys(users[0]).filter(key => key !== 'id');
    const csvContent = [
      headers.join(','),
      ...users.map(user => 
        headers.map(header => {
          const value = user[header];
          if (value instanceof Date) {
            return value.toISOString();
          }
          return `"${String(value || '').replace(/"/g, '""')}"`;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plate-drop-data-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-gray-700 hover:text-cardinal transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <div className="flex items-center space-x-2">
              <Heart className="w-6 h-6 text-cardinal" fill="currentColor" />
              <h1 className="text-xl font-bold text-cardinal">Admin Dashboard</h1>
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
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cardinal mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading data...</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <Users className="w-10 h-10 text-cardinal" />
                  <span className="text-4xl font-bold text-cardinal">{stats.totalUsers}</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Total Users</h3>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="w-10 h-10 text-green-600" />
                  <span className="text-4xl font-bold text-green-600">
                    {stats.totalUsers > 0 ? Math.round((stats.totalUsers * (stats.totalUsers - 1)) / 2) : 0}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Possible Matches</h3>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <Heart className="w-10 h-10 text-pink-600" fill="currentColor" />
                  <span className="text-4xl font-bold text-pink-600">
                    {Object.keys(stats.topicDistribution).length}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Topic Variety</h3>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-12">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Year Distribution</h3>
                <div className="space-y-2">
                  {Object.entries(stats.yearDistribution).map(([year, count]) => (
                    <div key={year} className="flex justify-between items-center">
                      <span className="text-gray-700">{year}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-cardinal h-2 rounded-full"
                            style={{ width: `${(count / stats.totalUsers) * 100}%` }}
                          />
                        </div>
                        <span className="text-gray-900 font-semibold w-8 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Favorite Topics</h3>
                <div className="space-y-2">
                  {Object.entries(stats.topicDistribution)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([topic, count]) => (
                      <div key={topic} className="flex justify-between items-center">
                        <span className="text-gray-700 text-sm">{topic}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${(count / stats.totalUsers) * 100}%` }}
                            />
                          </div>
                          <span className="text-gray-900 font-semibold w-8 text-right">{count}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">All Users</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Favorite Topic</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teaching Style</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.year}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.favoriteCS106BTopic}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{user.teachingStyle}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Admin;
