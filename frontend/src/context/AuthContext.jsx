import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Use the address from your .env file
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const storedUser = localStorage.getItem('userInfo');
    if (storedUser) {
      setUserInfo(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      // 🚀 Pointing to the real Backend Address
      const { data } = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
      
      setUserInfo(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      toast.success('Logged in successfully!');
      setError(null);
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      setError(message);
      toast.error(message);
    }
  };
  
  const register = async (name, email, password) => {
     try {
      // 🚀 Pointing to the real Backend Address
      const { data } = await axios.post(`${API_BASE_URL}/auth/register`, { name, email, password });
      
      setUserInfo(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      toast.success('Registered successfully!');
      setError(null);
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      setError(message);
      toast.error(message);
    }
  };

  const logout = () => {
    setUserInfo(null);
    localStorage.removeItem('userInfo');
    toast.success('Logged out!');
  };

  return (
    <AuthContext.Provider value={{ userInfo, loading, error, login, logout, register }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};