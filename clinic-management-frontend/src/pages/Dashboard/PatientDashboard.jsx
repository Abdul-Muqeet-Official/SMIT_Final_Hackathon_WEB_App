import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { Calendar, FileText, Download, Clock, Activity, User } from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  useEffect(() => {
    fetchPatientData();
  }, []);

  const fetchPatientData = async () => {
    try {
      // Instead of fetching all patients, we need to get patient by user ID
      // First, try to find patient by createdBy field (assuming patient is linked to user)
      try {
        const patientsRes = await api.get('/patients');
        const currentPatient = patientsRes.data.find(p => p.createdBy === user?._id);
        
        if (currentPatient) {
          setPatient(currentPatient);
          
          // Get patient's appointments
          const appointmentsRes = await api.get('/appointments');
          const patientAppointments = appointmentsRes.data.filter(
            apt => apt.patient?._id === currentPatient._id
          );
          setAppointments(patientAppointments);

          // Get patient's prescriptions
          try {
            const prescriptionsRes = await api.get(`/prescriptions/patient/${currentPatient._id}`);
            setPrescriptions(prescriptionsRes.data);
          } catch (error) {
            console.log('No prescriptions yet');
          }
        } else {
          // If no patient found, show message to register as patient
          toast.error('No patient profile found. Please contact receptionist.');
        }
      } catch (error) {
        console.log('Error fetching patients:', error);
        toast.error('Could not load patient data');
      }
    } catch (error) {
      toast.error('Failed to fetch your data');
    } finally {
      setLoading(false);
    }
  };

  // Alternative approach - if backend has endpoint to get patient by user ID
  // You could create this endpoint in backend: GET /api/patients/user/:userId
  // But for now, we'll use the above approach

  const downloadPrescriptionPDF = async (prescription) => {
    try {
      const element = document.createElement('div');
      element.innerHTML = `
        <div style="padding: 30px; font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">Clinic Management System</h1>
            <p style="color: #666;">Digital Prescription</p>
          </div>
          
          <div style="border: 2px solid #2563eb; padding: 20px; border-radius: 10px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
              <div>
                <h2 style="margin: 0; color: #333;">Patient: ${prescription.patient?.name}</h2>
                <p style="margin: 5px 0; color: #666;">Age: ${prescription.patient?.age} | Gender: ${prescription.patient?.gender}</p>
              </div>
              <div style="text-align: right;">
                <p style="margin: 0; color: #666;">Date: ${new Date(prescription.createdAt).toLocaleDateString()}</p>
                <p style="margin: 5px 0; color: #666;">Doctor: Dr. ${prescription.doctor?.name}</p>
              </div>
            </div>

            <div style="margin-bottom: 20px;">
              <h3 style="color: #2563eb; margin-bottom: 10px;">Diagnosis</h3>
              <p style="margin: 0; padding: 10px; background: #f3f4f6; border-radius: 5px;">${prescription.diagnosis}</p>
            </div>

            <div style="margin-bottom: 20px;">
              <h3 style="color: #2563eb; margin-bottom: 10px;">Prescribed Medicines</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="background: #2563eb; color: white;">
                    <th style="padding: 10px; text-align: left;">Medicine</th>
                    <th style="padding: 10px; text-align: left;">Dosage</th>
                    <th style="padding: 10px; text-align: left;">Duration</th>
                    <th style="padding: 10px; text-align: left;">Instructions</th>
                  </tr>
                </thead>
                <tbody>
                  ${prescription.medicines?.map(med => `
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                      <td style="padding: 10px;">${med.name}</td>
                      <td style="padding: 10px;">${med.dosage}</td>
                      <td style="padding: 10px;">${med.duration}</td>
                      <td style="padding: 10px;">${med.instructions}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            ${prescription.notes ? `
              <div style="margin-bottom: 20px;">
                <h3 style="color: #2563eb; margin-bottom: 10px;">Additional Notes</h3>
                <p style="margin: 0; padding: 10px; background: #f3f4f6; border-radius: 5px;">${prescription.notes}</p>
              </div>
            ` : ''}

            <div style="margin-top: 40px; border-top: 2px dashed #2563eb; padding-top: 20px; text-align: center; color: #666;">
              <p>This is a computer generated prescription. No signature required.</p>
            </div>
          </div>
        </div>
      `;
      
      document.body.appendChild(element);
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`prescription-${prescription.patient?.name}-${new Date().toLocaleDateString()}.pdf`);
      
      document.body.removeChild(element);
      toast.success('Prescription downloaded successfully');
    } catch (error) {
      toast.error('Failed to download prescription');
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Patient Dashboard</h1>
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
          {/* Patient Profile Card */}
          {patient ? (
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  <div className="bg-blue-100 p-3 rounded-full">
                    <User size={32} className="text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <h2 className="text-2xl font-bold">{patient.name}</h2>
                    <p className="text-gray-600">
                      {patient.age} years • {patient.gender} • {patient.contact}
                    </p>
                    {patient.bloodGroup && (
                      <p className="text-sm text-gray-500 mt-1">
                        Blood Group: {patient.bloodGroup}
                      </p>
                    )}
                  </div>
                </div>
                <Link
                  to="/appointments"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Book Appointment
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
              <p className="text-yellow-800">
                No patient profile found. Please contact the receptionist to register you as a patient.
              </p>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Calendar className="text-blue-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Total Appointments</p>
                  <p className="text-2xl font-bold">{appointments.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <FileText className="text-green-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Prescriptions</p>
                  <p className="text-2xl font-bold">{prescriptions.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Activity className="text-purple-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Upcoming</p>
                  <p className="text-2xl font-bold">
                    {appointments.filter(apt => apt.status === 'confirmed').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Appointments */}
          <h2 className="text-lg font-semibold mb-4">Recent Appointments</h2>
          <div className="bg-white rounded-lg shadow mb-8">
            {appointments.length > 0 ? (
              appointments.slice(0, 5).map((apt) => (
                <div key={apt._id} className="border-b last:border-b-0 p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-medium">Dr. {apt.doctor?.name}</p>
                        {getStatusBadge(apt.status)}
                      </div>
                      <p className="text-sm text-gray-600">{apt.symptoms}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        {new Date(apt.date).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(apt.date).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="p-4 text-gray-500 text-center">No appointments yet</p>
            )}
            <div className="px-4 py-3 border-t">
              <Link to="/appointments" className="text-blue-600 hover:text-blue-800 text-sm">
                View all appointments →
              </Link>
            </div>
          </div>

          {/* Recent Prescriptions */}
          <h2 className="text-lg font-semibold mb-4">Recent Prescriptions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {prescriptions.length > 0 ? (
              prescriptions.slice(0, 4).map((pres) => (
                <div key={pres._id} className="bg-white rounded-lg shadow p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium">Dr. {pres.doctor?.name}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(pres.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadPrescriptionPDF(pres)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <Download size={18} />
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">
                    <span className="font-medium">Diagnosis:</span> {pres.diagnosis}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Medicines:</span>{' '}
                    {pres.medicines?.map(m => m.name).join(', ')}
                  </p>
                  <button
                    onClick={() => setSelectedPrescription(pres)}
                    className="mt-3 text-blue-600 hover:text-blue-800 text-sm"
                  >
                    View Details →
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-2 bg-white rounded-lg shadow p-8 text-center">
                <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">No prescriptions yet</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Prescription Details Modal */}
      {selectedPrescription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Prescription Details</h2>
              <button
                onClick={() => setSelectedPrescription(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="border-b pb-4">
                <p className="text-sm text-gray-600">Doctor</p>
                <p className="font-medium">Dr. {selectedPrescription.doctor?.name}</p>
              </div>

              <div className="border-b pb-4">
                <p className="text-sm text-gray-600">Date</p>
                <p className="font-medium">
                  {new Date(selectedPrescription.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="border-b pb-4">
                <p className="text-sm text-gray-600">Diagnosis</p>
                <p className="font-medium">{selectedPrescription.diagnosis}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-2">Medicines</p>
                <div className="space-y-3">
                  {selectedPrescription.medicines?.map((med, idx) => (
                    <div key={idx} className="bg-gray-50 p-3 rounded">
                      <p className="font-medium">{med.name} - {med.dosage}</p>
                      <p className="text-sm text-gray-600">
                        Duration: {med.duration} • {med.instructions}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPrescription.notes && (
                <div>
                  <p className="text-sm text-gray-600">Additional Notes</p>
                  <p className="font-medium">{selectedPrescription.notes}</p>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => {
                    downloadPrescriptionPDF(selectedPrescription);
                    setSelectedPrescription(null);
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2"
                >
                  <Download size={16} /> Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;