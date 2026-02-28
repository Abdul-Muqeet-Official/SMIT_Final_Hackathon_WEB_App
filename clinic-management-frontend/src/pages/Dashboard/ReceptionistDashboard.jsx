import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { Calendar, Users, UserPlus, Clock, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ReceptionistDashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingAppointments: 0
  });
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [recentPatients, setRecentPatients] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch appointments
      const appointmentsRes = await api.get('/appointments');
      const today = new Date().toDateString();
      
      const todayApps = appointmentsRes.data.filter(apt => 
        new Date(apt.date).toDateString() === today
      );
      
      const pendingApps = appointmentsRes.data.filter(apt => 
        apt.status === 'pending'
      );

      setTodayAppointments(todayApps.slice(0, 5));
      
      // Fetch patients
      const patientsRes = await api.get('/patients');
      setRecentPatients(patientsRes.data.slice(0, 5));

      setStats({
        todayAppointments: todayApps.length,
        totalPatients: patientsRes.data.length,
        pendingAppointments: pendingApps.length
      });
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    }
  };

  const updateAppointmentStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}`, { status });
      toast.success(`Appointment ${status}`);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">Pending</span>,
      confirmed: <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Confirmed</span>,
      completed: <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">Completed</span>,
      cancelled: <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">Cancelled</span>,
    };
    return badges[status] || badges.pending;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Receptionist Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span>Welcome, {user?.name}</span>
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
          {/* Stats Cards */}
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
                <Clock className="text-yellow-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Pending Appointments</p>
                  <p className="text-2xl font-bold">{stats.pendingAppointments}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Link to="/patients" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <Users size={24} className="text-blue-600 mb-2" />
              <h3 className="text-lg font-semibold">Manage Patients</h3>
              <p className="text-gray-600">Add or view patients</p>
            </Link>

            <Link to="/appointments" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <Calendar size={24} className="text-green-600 mb-2" />
              <h3 className="text-lg font-semibold">New Appointment</h3>
              <p className="text-gray-600">Book appointment for patient</p>
            </Link>

            <Link to="/patients?action=new" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <UserPlus size={24} className="text-purple-600 mb-2" />
              <h3 className="text-lg font-semibold">Register Patient</h3>
              <p className="text-gray-600">Add new patient to system</p>
            </Link>
          </div>

          {/* Today's Appointments */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold">Today's Appointments</h2>
              </div>
              <div className="divide-y">
                {todayAppointments.length > 0 ? (
                  todayAppointments.map((apt) => (
                    <div key={apt._id} className="p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium">{apt.patient?.name}</p>
                          <p className="text-sm text-gray-600">Dr. {apt.doctor?.name}</p>
                        </div>
                        {getStatusBadge(apt.status)}
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                          {new Date(apt.date).toLocaleTimeString()}
                        </p>
                        {apt.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateAppointmentStatus(apt._id, 'confirmed')}
                              className="text-green-600 hover:text-green-800"
                            >
                              <CheckCircle size={18} />
                            </button>
                            <button
                              onClick={() => updateAppointmentStatus(apt._id, 'cancelled')}
                              className="text-red-600 hover:text-red-800"
                            >
                              <XCircle size={18} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="p-4 text-gray-500 text-center">No appointments today</p>
                )}
              </div>
            </div>

            {/* Recent Patients */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold">Recently Added Patients</h2>
              </div>
              <div className="divide-y">
                {recentPatients.length > 0 ? (
                  recentPatients.map((patient) => (
                    <div key={patient._id} className="p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">{patient.name}</p>
                          <p className="text-sm text-gray-600">
                            {patient.age} yrs - {patient.gender}
                          </p>
                        </div>
                        <p className="text-sm text-gray-500">{patient.contact}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="p-4 text-gray-500 text-center">No patients yet</p>
                )}
              </div>
              <div className="px-6 py-3 border-t">
                <Link to="/patients" className="text-blue-600 hover:text-blue-800 text-sm">
                  View all patients →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ReceptionistDashboard;