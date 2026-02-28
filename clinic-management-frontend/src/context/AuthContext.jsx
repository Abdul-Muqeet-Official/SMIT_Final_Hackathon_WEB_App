import { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setUser(data);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

//   const login = async (email, password) => {
//     const { data } = await api.post('/auth/login', { email, password });
//     setUser(data);
//     return data;
//   };

const login = async (email, password) => {
  console.log('1. Sending login request with:', { email, password });
  try {
    const { data } = await api.post('/auth/login', { email, password });
    console.log('2. Login success:', data);
    setUser(data);
    return data;
  } catch (error) {
    console.log('3. Login error details:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    throw error;
  }
};


// AuthContext.jsx mein register function add karo
const register = async (name, email, password, role) => {
  const { data } = await api.post('/auth/register', { name, email, password, role });
  setUser(data);
  return data;
};


  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};