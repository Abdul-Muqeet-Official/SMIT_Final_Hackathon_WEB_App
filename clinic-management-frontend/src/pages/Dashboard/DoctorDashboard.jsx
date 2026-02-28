import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { Calendar, Users, FileText, Activity, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    totalPrescriptions: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const fetchDoctorData = async () => {
    try {
      // Get today's appointments
      const appointmentsRes = await api.get('/appointments');
      const today = new Date().toDateString();
      const todayApps = appointmentsRes.data.filter(apt => 
        apt.doctor?._id === user?._id && 
        new Date(apt.date).toDateString() === today
      );
      setRecentAppointments(appointmentsRes.data.slice(0, 5));
      setStats({
        todayAppointments: todayApps.length,
        totalPatients: appointmentsRes.data.length,
        totalPrescriptions: 0 // Will implement later
      });
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Doctor Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span>Welcome, Dr. {user?.name}</span>
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Calendar className="text-blue-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Today's Appointments</p>
                  <p className="text-2xl font-bold">{stats.todayAppointments}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Users className="text-green-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Total Patients</p>
                  <p className="text-2xl font-bold">{stats.totalPatients}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <FileText className="text-purple-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Prescriptions</p>
                  <p className="text-2xl font-bold">{stats.totalPrescriptions}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Link to="/appointments" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <Calendar size={24} className="text-blue-600 mb-2" />
              <h3 className="text-lg font-semibold">Appointments</h3>
              <p className="text-gray-600">View and manage appointments</p>
            </Link>

            <Link to="/prescriptions" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <FileText size={24} className="text-green-600 mb-2" />
              <h3 className="text-lg font-semibold">Prescriptions</h3>
              <p className="text-gray-600">Create new prescriptions</p>
            </Link>

            <Link to="/patients" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <Users size={24} className="text-purple-600 mb-2" />
              <h3 className="text-lg font-semibold">Patients</h3>
              <p className="text-gray-600">View patient list</p>
            </Link>
          </div>

          {/* Recent Appointments */}
          <h2 className="text-lg font-semibold mb-4">Recent Appointments</h2>
          <div className="bg-white rounded-lg shadow">
            {recentAppointments.map((apt) => (
              <div key={apt._id} className="border-b last:border-b-0 p-4 hover:bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{apt.patient?.name}</p>
                    <p className="text-sm text-gray-600">{apt.symptoms}</p>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock size={14} className="mr-1" />
                    {new Date(apt.date).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;