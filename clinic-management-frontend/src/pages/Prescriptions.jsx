import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, FileText, Download, Calendar, User, Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';


const Prescriptions = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        patientId: '',
        appointmentId: '',
        diagnosis: '',
        medicines: [{ name: '', dosage: '', duration: '', instructions: '' }],
        notes: '',
    });

    useEffect(() => {
        fetchPrescriptions();
        fetchPatients();
        if (user?.role === 'doctor') {
            fetchAppointments();
        }
    }, []);

    const fetchPrescriptions = async () => {
        try {
            let url = '/prescriptions';
            if (user?.role === 'patient') {
                // Get patient ID from user
                const patient = await api.get('/patients?createdBy=' + user._id);
                if (patient.data[0]) {
                    url = `/prescriptions/patient/${patient.data[0]._id}`;
                }
            }
            const { data } = await api.get(url);
            setPrescriptions(data);
        } catch (error) {
            toast.error('Failed to fetch prescriptions');
        } finally {
            setLoading(false);
        }
    };

    const fetchPatients = async () => {
        try {
            const { data } = await api.get('/patients');
            setPatients(data);
        } catch (error) {
            console.error('Failed to fetch patients');
        }
    };

    const fetchAppointments = async () => {
        try {
            const { data } = await api.get('/appointments');
            // Filter completed appointments
            const completed = data.filter(apt => apt.status === 'completed');
            setAppointments(completed);
        } catch (error) {
            console.error('Failed to fetch appointments');
        }
    };

    const handleAddMedicine = () => {
        setFormData({
            ...formData,
            medicines: [...formData.medicines, { name: '', dosage: '', duration: '', instructions: '' }]
        });
    };

    const handleRemoveMedicine = (index) => {
        const newMedicines = formData.medicines.filter((_, i) => i !== index);
        setFormData({ ...formData, medicines: newMedicines });
    };

    const handleMedicineChange = (index, field, value) => {
        const newMedicines = [...formData.medicines];
        newMedicines[index][field] = value;
        setFormData({ ...formData, medicines: newMedicines });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/prescriptions', formData);
            setPrescriptions([data, ...prescriptions]);
            setShowModal(false);
            setFormData({
                patientId: '',
                appointmentId: '',
                diagnosis: '',
                medicines: [{ name: '', dosage: '', duration: '', instructions: '' }],
                notes: '',
            });
            toast.success('Prescription created successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create prescription');
        }
    };

    //   const viewPatientHistory = async (patientId) => {
    //     try {
    //       const { data } = await api.get(`/prescriptions/patient/${patientId}`);
    //       setSelectedPatient({
    //         ...patients.find(p => p._id === patientId),
    //         prescriptions: data
    //       });
    //     } catch (error) {
    //       toast.error('Failed to fetch patient history');
    //     }
    //   };

    const downloadPDF = async (prescription) => {
        try {
            // Create a temporary div for prescription layout
            const element = document.createElement('div');
            element.innerHTML = `
      <div style="padding: 20px; font-family: Arial;">
        <h1 style="color: #2563eb;">Clinic Management</h1>
        <h2>Prescription</h2>
        <p><strong>Patient:</strong> ${prescription.patient?.name}</p>
        <p><strong>Doctor:</strong> Dr. ${prescription.doctor?.name}</p>
        <p><strong>Date:</strong> ${new Date(prescription.createdAt).toLocaleDateString()}</p>
        <p><strong>Diagnosis:</strong> ${prescription.diagnosis}</p>
        <h3>Medicines:</h3>
        <ul>
          ${prescription.medicines?.map(med => `
            <li>
              <strong>${med.name}</strong> - ${med.dosage}<br/>
              Duration: ${med.duration}<br/>
              Instructions: ${med.instructions}
            </li>
          `).join('')}
        </ul>
        ${prescription.notes ? `<p><strong>Notes:</strong> ${prescription.notes}</p>` : ''}
      </div>
    `;

            document.body.appendChild(element);
            const canvas = await html2canvas(element);
            const imgData = canvas.toDataURL('image/png');

            const pdf = new jsPDF();
            pdf.addImage(imgData, 'PNG', 10, 10, 190, 0);
            pdf.save(`prescription-${prescription.patient?.name}.pdf`);

            document.body.removeChild(element);
            toast.success('PDF downloaded successfully');
        } catch (error) {
            toast.error('Failed to download PDF');
        }
    };

    // const viewPatientHistory = async (patientId) => {
    //     try {
    //         // Get patient details
    //         const patientRes = await api.get(`/patients/${patientId}`);

    //         // Get patient's prescriptions
    //         const { data } = await api.get(`/prescriptions/patient/${patientId}`);

    //         setSelectedPatient({
    //             ...patientRes.data,
    //             prescriptions: data
    //         });
    //     } catch (error) {
    //         toast.error('Failed to fetch patient history');
    //     }
    // };

//     const viewPatientHistory = async (patientId) => {
//   console.log('Patient ID:', patientId); // Debug
  
//   try {
//     // Get patient details
//     console.log('Fetching patient...');
//     const patientRes = await api.get(`/patients/${patientId}`);
//     console.log('Patient response:', patientRes.data);
    
//     // Get patient's prescriptions
//     console.log('Fetching prescriptions...');
//     const { data } = await api.get(`/prescriptions/patient/${patientId}`);
//     console.log('Prescriptions:', data);
    
//     setSelectedPatient({
//       ...patientRes.data,
//       prescriptions: data
//     });
    
//     toast.success('History loaded');
//   } catch (error) {
//     console.log('Error details:', {
//       status: error.response?.status,
//       data: error.response?.data,
//       message: error.message
//     });
//     toast.error('Failed to fetch patient history');
//   }
// };

const viewPatientHistory = async (patientId) => {
  try {
    // Get patient from the list we already have
    const patient = patients.find(p => p._id === patientId);
    
    // Get patient's prescriptions
    const { data } = await api.get(`/prescriptions/patient/${patientId}`);
    
    setSelectedPatient({
      ...patient,
      prescriptions: data
    });
  } catch (error) {
    toast.error('Failed to fetch patient history');
  }
};



    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-PK', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Prescriptions</h1>
                {user?.role === 'doctor' && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                        <Plus size={20} /> New Prescription
                    </button>
                )}
            </div>

            {/* Prescriptions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {prescriptions.map((prescription) => (
                    <div key={prescription._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
                        <div className="bg-blue-600 text-white px-4 py-2 flex justify-between items-center">
                            <span className="font-semibold">Prescription</span>
                            <span className="text-sm">{formatDate(prescription.createdAt)}</span>
                        </div>

                        <div className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <User size={16} className="text-gray-500" />
                                <span className="font-medium">{prescription.patient?.name}</span>
                            </div>

                            <div className="flex items-center gap-2 mb-3">
                                <Activity size={16} className="text-gray-500" />
                                <span className="text-sm text-gray-600">Dr. {prescription.doctor?.name}</span>
                            </div>

                            <div className="mb-3">
                                <p className="text-sm font-medium text-gray-700">Diagnosis:</p>
                                <p className="text-sm text-gray-600">{prescription.diagnosis}</p>
                            </div>

                            <div className="mb-3">
                                <p className="text-sm font-medium text-gray-700 mb-1">Medicines:</p>
                                <div className="space-y-2">
                                    {prescription.medicines?.map((med, idx) => (
                                        <div key={idx} className="text-sm bg-gray-50 p-2 rounded">
                                            <p className="font-medium">{med.name} - {med.dosage}</p>
                                            <p className="text-gray-600 text-xs">{med.duration} - {med.instructions}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {prescription.notes && (
                                <div className="mb-3">
                                    <p className="text-sm font-medium text-gray-700">Notes:</p>
                                    <p className="text-sm text-gray-600">{prescription.notes}</p>
                                </div>
                            )}

                            <div className="flex justify-end gap-2 mt-4 pt-3 border-t">
                                <button
                                    onClick={() => viewPatientHistory(prescription.patient?._id)}
                                    className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                                >
                                    <FileText size={14} /> View History
                                </button>
                                <button
                                    onClick={() => downloadPDF(prescription)}
                                    className="text-green-600 hover:text-green-800 text-sm flex items-center gap-1"
                                >
                                    <Download size={14} /> PDF
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {prescriptions.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-white rounded-lg">
                        <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-500">No prescriptions found</p>
                    </div>
                )}
            </div>

            {/* New Prescription Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-lg p-6 w-full max-w-2xl my-8">
                        <h2 className="text-xl font-bold mb-4">Create New Prescription</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <select
                                        value={formData.patientId}
                                        onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        required
                                    >
                                        <option value="">Select Patient</option>
                                        {patients.map(p => (
                                            <option key={p._id} value={p._id}>{p.name}</option>
                                        ))}
                                    </select>

                                    <select
                                        value={formData.appointmentId}
                                        onChange={(e) => setFormData({ ...formData, appointmentId: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="">Select Appointment (Optional)</option>
                                        {appointments.map(apt => (
                                            <option key={apt._id} value={apt._id}>
                                                {apt.patient?.name} - {formatDate(apt.date)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <textarea
                                    placeholder="Diagnosis"
                                    value={formData.diagnosis}
                                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    rows="2"
                                    required
                                />

                                {/* Medicines */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <label className="font-medium">Medicines</label>
                                        <button
                                            type="button"
                                            onClick={handleAddMedicine}
                                            className="text-blue-600 hover:text-blue-800 text-sm"
                                        >
                                            + Add Medicine
                                        </button>
                                    </div>

                                    {formData.medicines.map((medicine, index) => (
                                        <div key={index} className="border p-3 rounded-lg bg-gray-50">
                                            <div className="flex justify-between mb-2">
                                                <span className="font-medium">Medicine #{index + 1}</span>
                                                {formData.medicines.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveMedicine(index)}
                                                        className="text-red-600 hover:text-red-800 text-sm"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <input
                                                    type="text"
                                                    placeholder="Medicine Name"
                                                    value={medicine.name}
                                                    onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                                                    className="px-3 py-2 border border-gray-300 rounded-md"
                                                    required
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Dosage (e.g., 500mg)"
                                                    value={medicine.dosage}
                                                    onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                                                    className="px-3 py-2 border border-gray-300 rounded-md"
                                                    required
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Duration (e.g., 3 days)"
                                                    value={medicine.duration}
                                                    onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                                                    className="px-3 py-2 border border-gray-300 rounded-md"
                                                    required
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Instructions (e.g., After meal)"
                                                    value={medicine.instructions}
                                                    onChange={(e) => handleMedicineChange(index, 'instructions', e.target.value)}
                                                    className="px-3 py-2 border border-gray-300 rounded-md"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <textarea
                                    placeholder="Additional Notes"
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    rows="2"
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                >
                                    Create Prescription
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Patient History Modal */}
            {selectedPatient && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[80vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">{selectedPatient.name}'s Medical History</h2>
                            <button
                                onClick={() => setSelectedPatient(null)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            {selectedPatient.prescriptions?.map((pres, idx) => (
                                <div key={idx} className="border rounded-lg p-4">
                                    <div className="flex justify-between mb-2">
                                        <span className="font-medium">{formatDate(pres.createdAt)}</span>
                                        <span className="text-sm text-gray-600">Dr. {pres.doctor?.name}</span>
                                    </div>
                                    <p className="text-sm mb-2"><span className="font-medium">Diagnosis:</span> {pres.diagnosis}</p>
                                    <div>
                                        <p className="text-sm font-medium mb-1">Medicines:</p>
                                        {pres.medicines?.map((med, i) => (
                                            <p key={i} className="text-sm text-gray-600 ml-2">• {med.name} - {med.dosage} ({med.duration})</p>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Prescriptions;