"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";


const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if token exists in localStorage on initial load
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
      // Ideally, you would fetch user details here using the token
      // For now, we'll just assume they are logged in if a token exists
      setUser({ isLoggedIn: true });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post("http://localhost:5000/api/investors/login", {
        email,
        password,
      });

      if (response.data && response.data.token) {
        const { token } = response.data;
        setToken(token);
        localStorage.setItem("token", token);
        setUser({ email, isLoggedIn: true });
        return { success: true };
      } else if (response.data === "no user found") {
        return { success: false, message: "Invalid credentials" };
      }
      return { success: false, message: "Login failed" };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, message: error.response?.data?.message || "Login failed" };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
