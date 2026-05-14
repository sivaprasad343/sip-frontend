"use client";

import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { User, Mail, Shield, AlertCircle, Search } from "lucide-react";

export default function Investors() {
  const { token } = useAuth();
  const [searchId, setSearchId] = useState("");
  const [investor, setInvestor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchInvestor = async (e) => {
    e?.preventDefault();
    
    if (!searchId.trim()) {
      setError("Please enter an Investor ID.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setInvestor(null);
      
      const headers = { Authorization: token };
      const res = await axios.get(`http://localhost:5000/api/investors/${searchId}`, { headers });
      
      if (res.data) {
        setInvestor(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Investor not found or failed to fetch details.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Investor Search</h1>
        <p className="text-slate-500 mt-1">Look up investor details by their Investor ID.</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={fetchInvestor} className="flex gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={20} />
          </div>
          <input
            type="text"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="Enter Investor ID (e.g. INV101)"
            className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {investor && !loading && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative mt-8">
          <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
          
          <div className="px-8 pb-8 relative">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center border-4 border-white shadow-lg absolute -top-12">
              <div className="w-full h-full bg-slate-100 text-slate-600 rounded-full flex items-center justify-center">
                <User size={40} />
              </div>
            </div>

            <div className="mt-16">
              <h2 className="text-2xl font-bold text-slate-900">{investor.full_name || "N/A"}</h2>
              <div className="flex items-center gap-2 mt-2 text-slate-600">
                <Mail size={16} />
                <span>{investor.email || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2 mt-1 text-slate-600">
                <Shield size={16} />
                <span className="capitalize">{investor.role || "Investor"}</span>
              </div>
            </div>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-slate-100">
              <div>
                <p className="text-sm font-medium text-slate-500">Investor ID</p>
                <p className="font-semibold text-slate-900 mt-1">#{investor.investor_id}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Account Status</p>
                <p className="font-semibold text-green-600 mt-1 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
                  Active
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Phone</p>
                <p className="font-semibold text-slate-900 mt-1">{investor.phone_no || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">PAN Card</p>
                <p className="font-semibold text-slate-900 mt-1">{investor.pancard_no || "N/A"}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm font-medium text-slate-500">Address</p>
                <p className="font-semibold text-slate-900 mt-1">{investor.address || "N/A"}</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {!investor && !loading && !error && (
        <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-200 rounded-2xl">
          Enter an Investor ID above to view their profile.
        </div>
      )}
    </div>
  );
}
