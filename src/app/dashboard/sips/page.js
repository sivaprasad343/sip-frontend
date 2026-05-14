"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { CalendarClock, Play, AlertCircle, TrendingUp } from "lucide-react";

export default function SIPs() {
  const { token } = useAuth();
  const [sip, setSip] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  // Hardcoded ID as per plan
  const SIP_ID = '1001';

  const fetchSipData = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: token };
      
      const sipRes = await axios.get(`http://localhost:5000/api/sip/${SIP_ID}`, { headers });
      if (sipRes.data) {
        setSip(sipRes.data);
      }

      const txRes = await axios.get(`http://localhost:5000/api/sip/${SIP_ID}/transactions`, { headers });
      if (Array.isArray(txRes.data)) {
        setTransactions(txRes.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch SIP details.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchSipData();
    }
  }, [token]);

  const handleProcessSip = async () => {
    try {
      setProcessing(true);
      const headers = { Authorization: token };
      await axios.post(`http://localhost:5000/api/sip/${SIP_ID}/process`, {}, { headers });
      
      // Refresh data after successful processing
      await fetchSipData();
      alert("SIP processed successfully!");
    } catch (err) {
      alert("Failed to process SIP: " + (err.response?.data?.message || err.message));
    } finally {
      setProcessing(false);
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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">SIP Management</h1>
          <p className="text-slate-500 mt-1">View your SIP details and manual execution.</p>
        </div>
        
        {sip && (
          <button 
            onClick={handleProcessSip}
            disabled={processing || sip.status !== 'ACTIVE'}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Play size={18} className="fill-current" />
            )}
            <span>Process SIP Now</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {sip && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* SIP Details Card */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <CalendarClock size={20} className="text-indigo-600" />
                SIP Plan Info
              </h3>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${sip.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {sip.status}
              </span>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <p className="text-sm font-medium text-slate-500">SIP ID</p>
                <p className="font-semibold text-slate-900 mt-1">#{sip.sip_id}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Amount</p>
                <p className="font-bold text-2xl text-slate-900 mt-1">₹{sip.sip_amount.toLocaleString("en-IN")}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">Frequency</p>
                  <p className="font-medium text-slate-900 mt-1 capitalize">{sip.frequency}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Next Date</p>
                  <p className="font-medium text-slate-900 mt-1">{sip.next_sip_date}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Start Date</p>
                  <p className="font-medium text-slate-900 mt-1">{sip.start_date}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Fund ID</p>
                  <p className="font-medium text-slate-900 mt-1">#{sip.fund_id}</p>
                </div>
              </div>
            </div>
          </div>

          {/* SIP Transactions Table */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <TrendingUp size={20} className="text-indigo-600" />
                Execution History
              </h3>
              <span className="text-sm font-medium text-slate-500">{transactions.length} Records</span>
            </div>
            
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse min-w-full">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                  <tr className="text-slate-500 text-sm">
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium text-right">Amount</th>
                    <th className="px-6 py-4 font-medium text-right">NAV Applied</th>
                    <th className="px-6 py-4 font-medium text-right">Units Allotted</th>
                    <th className="px-6 py-4 font-medium text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.length > 0 ? (
                    transactions.map((tx, index) => (
                      <tr key={index} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-slate-900 font-medium">
                          {new Date(tx.transaction_date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right text-slate-600">
                          ₹{tx.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="px-6 py-4 text-right text-slate-600">
                          ₹{tx.nav_at_purchase}
                        </td>
                        <td className="px-6 py-4 text-right text-slate-600 font-medium text-indigo-600">
                          {tx.units_allocated.toFixed(4)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${tx.status === 'SUCCESS' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                        No transactions found for this SIP yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
