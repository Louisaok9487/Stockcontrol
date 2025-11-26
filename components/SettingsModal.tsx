import React, { useState, useEffect } from 'react';
import { AppSettings } from '../types';
import { X, Save, Database, HelpCircle, Copy, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [showHelp, setShowHelp] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setFormData(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const sqlCode = `create table public.inventory (
  id text primary key,
  name text not null,
  description text,
  quantity integer default 0,
  category text,
  image text,
  "updatedAt" bigint
);`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50 flex-shrink-0">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-600" />
            Data Settings
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6 flex-grow">
          
          {/* Supabase Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Database className="w-4 h-4 text-green-600" />
                <span>Cloud Sync (Supabase)</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  name="useSupabase" 
                  checked={formData.useSupabase} 
                  onChange={handleChange} 
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
            
            <p className="text-xs text-gray-500">
              Enable this to sync your stock across multiple devices.
            </p>

            <div className={`space-y-4 transition-all duration-300 ${formData.useSupabase ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
              
              <button 
                type="button" 
                onClick={() => setShowHelp(!showHelp)}
                className="w-full text-left bg-indigo-50 p-3 rounded-lg border border-indigo-100 hover:bg-indigo-100 transition-colors"
              >
                <div className="flex items-center justify-between text-sm font-semibold text-indigo-800 mb-1">
                  <span className="flex items-center gap-2"><HelpCircle className="w-4 h-4" /> Setup Instructions</span>
                  <span className="text-xs font-normal">{showHelp ? 'Hide' : 'Show'}</span>
                </div>
                {!showHelp && <p className="text-xs text-indigo-600">Click to see how to create your database table.</p>}
              </button>

              {showHelp && (
                <div className="bg-slate-50 p-4 rounded-lg text-xs text-slate-700 space-y-3 border border-slate-200">
                  <ol className="list-decimal pl-4 space-y-2">
                    <li>Create a free project at <a href="https://supabase.com" target="_blank" className="text-blue-600 underline font-bold">supabase.com</a>.</li>
                    <li>
                      <strong>Create the Table:</strong> Go to the <strong>SQL Editor</strong> (left sidebar), paste the code below, and click <strong>Run</strong>.
                      <div className="mt-2 relative">
                        <pre className="bg-slate-800 text-slate-100 p-3 rounded-md overflow-x-auto font-mono text-[10px] leading-relaxed">
{sqlCode}
                        </pre>
                        <button 
                          type="button"
                          onClick={copyToClipboard}
                          className="absolute top-2 right-2 p-1.5 bg-white/10 hover:bg-white/20 text-white rounded transition-colors"
                          title="Copy SQL"
                        >
                          {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </li>
                    <li><strong>Get Credentials:</strong> Go to <strong>Project Settings</strong> &rarr; <strong>API</strong>.</li>
                    <li>Copy the <strong>Project URL</strong> and <strong>anon / public key</strong> into the fields below.</li>
                  </ol>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Project URL</label>
                  <input
                    type="text"
                    name="supabaseUrl"
                    placeholder="https://xyz.supabase.co"
                    value={formData.supabaseUrl}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Anon Public Key</label>
                  <input
                    type="password"
                    name="supabaseKey"
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI..."
                    value={formData.supabaseKey}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
            <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-md active:scale-[0.98]"
            >
                <Save className="w-5 h-5" />
                Save Settings
            </button>
        </div>

      </div>
    </div>
  );
};

export default SettingsModal;