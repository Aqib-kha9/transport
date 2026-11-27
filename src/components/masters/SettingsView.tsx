import React, { useState } from 'react';
import { Settings, Save, RotateCcw, Plus, Trash2, Building, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { CompanySettings } from '../../types/master';

interface SettingsViewProps {
  settings: CompanySettings;
  onSaveSettings: (settings: CompanySettings) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetData,
}) => {
  const [formData, setFormData] = useState<CompanySettings>(settings);
  const [isSaved, setIsSaved] = useState(false);
  const [newTerm, setNewTerm] = useState('');

  const handleChange = (field: keyof CompanySettings, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  const handleAddTerm = () => {
    if (!newTerm.trim()) return;
    setFormData((prev) => ({
      ...prev,
      termsAndConditions: [...prev.termsAndConditions, newTerm.trim()],
    }));
    setNewTerm('');
    setIsSaved(false);
  };

  const handleRemoveTerm = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      termsAndConditions: prev.termsAndConditions.filter((_, i) => i !== index),
    }));
    setIsSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="p-4 space-y-4 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>System Settings & Business Profile</span>
          </h2>
          <p className="text-xs text-slate-500">
            Configure your Transporter company identity, GSTIN, document auto-numbering prefixes and Bilty terms.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={onResetData}
            className="flex items-center space-x-1 border border-slate-300 text-slate-700 hover:bg-slate-100 px-3 py-1.5 rounded text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {isSaved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span className="font-semibold">Settings saved successfully. All future Bilties and Challans will use these values.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Section 1: Business Identity */}
        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm space-y-3">
          <span className="font-bold text-slate-900 uppercase text-[11px] block border-b border-slate-200 pb-2 flex items-center space-x-1.5">
            <Building className="w-4 h-4 text-slate-600" />
            <span>Transporter / Agency Profile</span>
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Company Registered Name</label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
                className="w-full p-2 border border-slate-300 rounded font-bold text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Tagline / Subtitle</label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => handleChange('tagline', e.target.value)}
                className="w-full p-2 border border-slate-300 rounded text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Head Office Address</label>
            <input
              type="text"
              value={formData.registeredAddress}
              onChange={(e) => handleChange('registeredAddress', e.target.value)}
              className="w-full p-2 border border-slate-300 rounded text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">State Code</label>
              <input
                type="text"
                value={formData.stateCode}
                onChange={(e) => handleChange('stateCode', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Legal Jurisdiction City</label>
              <input
                type="text"
                value={formData.jurisdictionCity}
                onChange={(e) => handleChange('jurisdictionCity', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Primary Phone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Alternate Phone</label>
              <input
                type="text"
                value={formData.alternatePhone || ''}
                onChange={(e) => handleChange('alternatePhone', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Tax & Banking */}
        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm space-y-3">
          <span className="font-bold text-slate-900 uppercase text-[11px] block border-b border-slate-200 pb-2 flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-slate-600" />
            <span>GSTIN, Tax & Bank Account</span>
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Transporter GSTIN</label>
              <input
                type="text"
                value={formData.gstin}
                onChange={(e) => handleChange('gstin', e.target.value.toUpperCase())}
                className="w-full p-1.5 border border-slate-300 rounded font-mono font-bold text-xs uppercase"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">PAN Number</label>
              <input
                type="text"
                value={formData.pan}
                onChange={(e) => handleChange('pan', e.target.value.toUpperCase())}
                className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs uppercase"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">GTA SAC Code</label>
              <input
                type="text"
                value={formData.sacCode}
                onChange={(e) => handleChange('sacCode', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Bank Name</label>
              <input
                type="text"
                value={formData.bankName}
                onChange={(e) => handleChange('bankName', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Account Number</label>
              <input
                type="text"
                value={formData.accountNumber}
                onChange={(e) => handleChange('accountNumber', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">IFSC Code</label>
              <input
                type="text"
                value={formData.ifscCode}
                onChange={(e) => handleChange('ifscCode', e.target.value.toUpperCase())}
                className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs uppercase"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Branch</label>
              <input
                type="text"
                value={formData.branchName}
                onChange={(e) => handleChange('branchName', e.target.value)}
                className="w-full p-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Document Prefixes & Auto Numbering */}
        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm space-y-3">
          <span className="font-bold text-slate-900 uppercase text-[11px] block border-b border-slate-200 pb-2">
            Document Series & Auto-Numbering Setup
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-2">
              <span className="font-bold text-slate-800 text-[11px] block">Bilty (LR) Number Series</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Prefix</label>
                  <input
                    type="text"
                    value={formData.biltyPrefix}
                    onChange={(e) => handleChange('biltyPrefix', e.target.value)}
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Next Sequence #</label>
                  <input
                    type="number"
                    value={formData.biltyNextNumber}
                    onChange={(e) => handleChange('biltyNextNumber', Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
                  />
                </div>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Sample Output: {formData.biltyPrefix}{formData.biltyNextNumber.toString().padStart(4, '0')}
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-2">
              <span className="font-bold text-slate-800 text-[11px] block">Challan Number Series</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Prefix</label>
                  <input
                    type="text"
                    value={formData.challanPrefix}
                    onChange={(e) => handleChange('challanPrefix', e.target.value)}
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Next Sequence #</label>
                  <input
                    type="number"
                    value={formData.challanNextNumber}
                    onChange={(e) => handleChange('challanNextNumber', Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
                  />
                </div>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Sample Output: {formData.challanPrefix}{formData.challanNextNumber.toString().padStart(4, '0')}
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Carriage by Road Terms & Conditions */}
        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm space-y-3">
          <span className="font-bold text-slate-900 uppercase text-[11px] block border-b border-slate-200 pb-2">
            Carriage by Road Act (Terms & Conditions Printed on Bilty)
          </span>

          <div className="space-y-2">
            {formData.termsAndConditions.map((term, index) => (
              <div key={index} className="flex items-center space-x-2 bg-slate-50 p-2 rounded border border-slate-200">
                <span className="font-mono text-slate-500 font-bold w-5">{index + 1}.</span>
                <span className="flex-1 text-slate-800">{term}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTerm(index)}
                  className="text-slate-400 hover:text-rose-600 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="text"
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)}
              placeholder="Add another legal term or clause..."
              className="flex-1 p-1.5 border border-slate-300 rounded text-xs"
            />
            <button
              type="button"
              onClick={handleAddTerm}
              className="px-3 py-1.5 bg-slate-800 text-white rounded text-xs font-medium"
            >
              Add Term
            </button>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded text-xs font-semibold shadow-sm transition-colors"
          >
            <Save className="w-3.5 h-3.5 text-emerald-400" />
            <span>Save All Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
