"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { TrendingUp, Wallet, Activity, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const { user, token } = useAuth();
  const [networth, setNetworth] = useState(0);
  const [holdings, setHoldings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Hardcoding investor ID to INV101 for now since backend auth doesn't provide it
  const INVESTOR_ID = 'INV101';
  const SIP_ID = '1001';

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const headers = { Authorization: token };
        
        // Fetch Networth
        const networthRes = await axios.get(`http://localhost:5000/api/investors/${INVESTOR_ID}/networth`, { headers });
        if (networthRes.data && networthRes.data.networth) {
          setNetworth(networthRes.data.networth);
        }

        // Fetch Holdings
        const holdingsRes = await axios.get(`http://localhost:5000/api/investors/${INVESTOR_ID}/holdings`, { headers });
        if (Array.isArray(holdingsRes.data)) {
          setHoldings(holdingsRes.data);
        }

        // Fetch Transactions
        const transactionsRes = await axios.get(`http://localhost:5000/api/sip/${SIP_ID}/transactions`, { headers });
        if (Array.isArray(transactionsRes.data)) {
          setTransactions(transactionsRes.data);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboardData();
    }
  }, [token]);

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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 mt-1">Track your investments and current net worth.</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm">
          <span>Add Investment</span>
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Net Worth Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Wallet size={100} />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-medium text-slate-500 mb-1">Total Net Worth</p>
            <h2 className="text-4xl font-bold text-slate-900 mb-2">
              ₹{networth.toLocaleString("en-IN")}
            </h2>
            <div className="flex items-center text-sm text-green-600 bg-green-50 w-fit px-2 py-1 rounded-md font-medium">
              <TrendingUp size={14} className="mr-1" />
              <span>+2.4% this month</span>
            </div>
          </div>
        </div>

        {/* Active Holdings Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Activity size={100} />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-medium text-slate-500 mb-1">Active Holdings</p>
            <h2 className="text-4xl font-bold text-slate-900 mb-2">
              {holdings.length}
            </h2>
            <div className="flex items-center text-sm text-blue-600 bg-blue-50 w-fit px-2 py-1 rounded-md font-medium">
              <span>Across different funds</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800">Your Holdings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                <th className="px-6 py-4 font-medium">Fund Name</th>
                <th className="px-6 py-4 font-medium text-right">Total Units</th>
                <th className="px-6 py-4 font-medium text-right">Latest NAV</th>
                <th className="px-6 py-4 font-medium text-right">Current Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {holdings.length > 0 ? (
                holdings.map((holding, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {holding.fund_name}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-600">
                      {holding.total_units}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-600">
                      ₹{holding.latest_nav}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900">
                      ₹{holding.current_value.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                    No holdings found. Start investing to see your portfolio here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transactions Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800">Recent Transactions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Fund Name</th>
                <th className="px-6 py-4 font-medium text-right">Amount</th>
                <th className="px-6 py-4 font-medium text-right">NAV</th>
                <th className="px-6 py-4 font-medium text-right">Units</th>
                <th className="px-6 py-4 font-medium text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length > 0 ? (
                transactions.map((tx, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-slate-600">
                      {new Date(tx.transaction_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {tx.fund_name}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-600">
                      ₹{tx.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-600">
                      ₹{tx.nav_at_purchase}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-600">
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
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                    No transactions found.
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
