"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { LineChart, Edit2, Check, X, AlertCircle } from "lucide-react";

export default function Funds() {
  const { token } = useAuth();
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for inline editing
  const [editingFundId, setEditingFundId] = useState(null);
  const [editNavValue, setEditNavValue] = useState("");
  const [savingId, setSavingId] = useState(null);

  const fetchFunds = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: token };
      const res = await axios.get("http://localhost:5000/api/funds", { headers });
      if (Array.isArray(res.data)) {
        setFunds(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch funds.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchFunds();
    }
  }, [token]);

  const handleEditClick = (fund) => {
    setEditingFundId(fund.fund_id);
    setEditNavValue(fund.latest_nav);
  };

  const handleCancelEdit = () => {
    setEditingFundId(null);
    setEditNavValue("");
  };

  const handleSaveNav = async (fundId) => {
    try {
      setSavingId(fundId);
      const headers = { Authorization: token };
      await axios.put(`http://localhost:5000/api/funds/${fundId}/nav`, {
        nav: parseFloat(editNavValue)
      }, { headers });
      
      // Update local state
      setFunds(funds.map(f => f.fund_id === fundId ? { ...f, latest_nav: parseFloat(editNavValue) } : f));
      setEditingFundId(null);
      setEditNavValue("");
    } catch (err) {
      alert("Failed to update NAV: " + (err.response?.data?.message || err.message));
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Mutual Funds</h1>
          <p className="text-slate-500 mt-1">View available funds and update their Net Asset Value (NAV).</p>
        </div>
        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
          <LineChart size={24} />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                <th className="px-6 py-4 font-medium">Fund ID</th>
                <th className="px-6 py-4 font-medium">Fund Name</th>
                <th className="px-6 py-4 font-medium text-right">Latest NAV (₹)</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {funds.length > 0 ? (
                funds.map((fund) => (
                  <tr key={fund.fund_id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-slate-500">#{fund.fund_id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{fund.fund_name}</td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900 w-48">
                      {editingFundId === fund.fund_id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editNavValue}
                          onChange={(e) => setEditNavValue(e.target.value)}
                          className="w-full text-right border border-slate-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          disabled={savingId === fund.fund_id}
                        />
                      ) : (
                        `₹${fund.latest_nav}`
                      )}
                    </td>
                    <td className="px-6 py-4 text-right w-32">
                      {editingFundId === fund.fund_id ? (
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleSaveNav(fund.fund_id)}
                            disabled={savingId === fund.fund_id}
                            className="p-1.5 bg-green-100 text-green-700 hover:bg-green-200 rounded-md transition-colors disabled:opacity-50"
                            title="Save"
                          >
                            <Check size={16} />
                          </button>
                          <button 
                            onClick={handleCancelEdit}
                            disabled={savingId === fund.fund_id}
                            className="p-1.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-md transition-colors disabled:opacity-50"
                            title="Cancel"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEditClick(fund)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors inline-flex"
                          title="Edit NAV"
                        >
                          <Edit2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                    No mutual funds available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
