// import { useAuth } from '../../context/AuthContext';

// const AdminDashboard = () => {
//   const { user, logout } = useAuth();

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <nav className="bg-white shadow-sm">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between h-16">
//             <div className="flex items-center">
//               <h1 className="text-xl font-semibold">Admin Dashboard</h1>
//             </div>
//             <div className="flex items-center space-x-4">
//               <span>Welcome, {user?.name}</span>
//               <button
//                 onClick={logout}
//                 className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
//               >
//                 Logout
//               </button>
//             </div>
//           </div>
//         </div>
//       </nav>

//       <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
//         <div className="px-4 py-6 sm:px-0">
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//             {/* Stats Cards */}
//             <div className="bg-white overflow-hidden shadow rounded-lg">
//               <div className="p-5">
//                 <div className="flex items-center">
//                   <div className="flex-1">
//                     <p className="text-sm font-medium text-gray-500 truncate">
//                       Total Doctors
//                     </p>
//                     <p className="text-2xl font-semibold text-gray-900">5</p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white overflow-hidden shadow rounded-lg">
//               <div className="p-5">
//                 <div className="flex items-center">
//                   <div className="flex-1">
//                     <p className="text-sm font-medium text-gray-500 truncate">
//                       Total Patients
//                     </p>
//                     <p className="text-2xl font-semibold text-gray-900">10</p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white overflow-hidden shadow rounded-lg">
//               <div className="p-5">
//                 <div className="flex items-center">
//                   <div className="flex-1">
//                     <p className="text-sm font-medium text-gray-500 truncate">
//                       Today's Appointments
//                     </p>
//                     <p className="text-2xl font-semibold text-gray-900">3</p>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </main>
//     </div>
//   );
// };

// export default AdminDashboard;


import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';  // ← Ye import karna mat bhoolna

const AdminDashboard = () => {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-semibold">Admin Dashboard</h1>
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
                        <div className="bg-white overflow-hidden shadow rounded-lg">
                            <div className="p-5">
                                <div className="flex items-center">
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-500 truncate">
                                            Total Doctors
                                        </p>
                                        <p className="text-2xl font-semibold text-gray-900">5</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow rounded-lg">
                            <div className="p-5">
                                <div className="flex items-center">
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-500 truncate">
                                            Total Patients
                                        </p>
                                        <p className="text-2xl font-semibold text-gray-900">10</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow rounded-lg">
                            <div className="p-5">
                                <div className="flex items-center">
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-500 truncate">
                                            Today's Appointments
                                        </p>
                                        <p className="text-2xl font-semibold text-gray-900">3</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions - Yeh paste kiya hai */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <Link to="/patients" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                            <h3 className="text-lg font-semibold">Manage Patients</h3>
                            <p className="text-gray-600">View and manage all patients</p>
                        </Link>

                        {/* Aur actions baad mein add karenge */}
                        <Link to="/appointments" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                            <h3 className="text-lg font-semibold">Manage Appointments</h3>
                            <p className="text-gray-600">Book and manage appointments</p>
                        </Link>
                        <Link to="/prescriptions" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                            <h3 className="text-lg font-semibold">Prescriptions</h3>
                            <p className="text-gray-600">View and manage prescriptions</p>
                        </Link>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;