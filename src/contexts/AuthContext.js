// src/contexts/AuthContext.js
import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authToken, setAuthToken] = useState(null);
  const [user, setUser] = useState(null);

  const signup = async (signupData) => {
    try {
      const response = await axios.post('http://localhost:8080/api/auth/signup', signupData);
      return { success: true };
    } catch (error) {
      console.error("Signup error:", error);
      return {
        success: false,
        error: error.response?.data || "Signup failed. Try again.",
      };
    }
  };

const login = async (loginData) => {
  try {
    const response = await axios.post('http://localhost:8080/api/auth/login', loginData);
    const { token, username } = response.data;

    console.log("Login successful:", response.data); // Add this

    setAuthToken(token);
    setUser(username);
    return { success: true };
  } catch (error) {
    console.error("Login error:", error.response?.data, error.message); // Add this

    return {
      success: false,
      error: error.response?.data || "Login failed. Try again.",
    };
  }
};

  const value = {
    user,
    signup,
    login,
    authToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
