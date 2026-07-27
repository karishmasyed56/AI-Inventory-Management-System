import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { settingsService, authService } from '../services/api';
import { Settings as SettingsIcon, Building, User, Lock, Moon, Sun, Globe } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [company, setCompany] = useState({
    companyName: 'Apex Enterprise Global',
    taxId: 'US-88291039-TX',
    currency: '$',
    currencyCode: 'USD',
    language: 'en',
    address: '100 Innovation Way, Suite 500, Austin, TX 78701',
    email: 'support@apexenterprise.com',
    phone: '+1 (800) 555-0199'
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    settingsService.getSettings()
      .then(res => {
        if (res.data.success) setCompany(res.data.settings);
      })
      .catch(() => {});
  }, []);

  const handleUpdateCompany = async (e) => {
    e.preventDefault();
    try {
      await settingsService.updateSettings(company);
      alert('Company settings updated!');
    } catch (e) {
      alert('Error updating settings');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setMsg('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error updating password');
    }
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">System & Account Settings</h1>
        <p className="text-xs text-slate-500">Configure company metadata, currency, dark theme preferences, and security credentials</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Company Settings */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-blue-500" />
            Company Branding & Localization
          </h3>

          <form onSubmit={handleUpdateCompany} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Company Name</label>
              <input
                type="text"
                value={company.companyName}
                onChange={(e) => setCompany({ ...company, companyName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Tax ID / VAT</label>
                <input
                  type="text"
                  value={company.taxId}
                  onChange={(e) => setCompany({ ...company, taxId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Currency Symbol</label>
                <select
                  value={company.currency}
                  onChange={(e) => setCompany({ ...company, currency: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none font-bold"
                >
                  <option value="$">$ (USD)</option>
                  <option value="€">€ (EUR)</option>
                  <option value="£">£ (GBP)</option>
                  <option value="₹">₹ (INR)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">Address</label>
              <input
                type="text"
                value={company.address}
                onChange={(e) => setCompany({ ...company, address: e.target.value })}
                className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-500/20 transition-all"
            >
              Save Company Settings
            </button>
          </form>
        </div>

        {/* User Account & Security */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-purple-500" />
            Account Security & Theme Toggle
          </h3>

          {/* Theme Toggle Box */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {isDark ? <Moon className="w-5 h-5 text-amber-400" /> : <Sun className="w-5 h-5 text-slate-700" />}
              <div>
                <div className="font-bold text-xs text-slate-900 dark:text-white">Appearance Theme</div>
                <div className="text-[10px] text-slate-400">Current: {isDark ? 'Dark Mode' : 'Light Mode'}</div>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs"
            >
              Switch Theme
            </button>
          </div>

          {/* Password Change Form */}
          <form onSubmit={handleChangePassword} className="space-y-3 text-xs pt-2">
            <div className="font-bold text-slate-900 dark:text-white">Change Password</div>

            {msg && <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 font-semibold">{msg}</div>}

            <div>
              <label className="block font-semibold mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-md shadow-purple-500/20 transition-all"
            >
              Update Password
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};

export default Settings;
