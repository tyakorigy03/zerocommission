import React, { useState } from 'react';
import { Modal } from './DashboardComponents';
import { supabase } from '../../../lib/supabase';

export default function AddLeadModal({ isOpen, onClose, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        status: 'New',
        notes: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { error } = await supabase
                .from('leads')
                .insert([formData]);

            if (error) throw error;

            if (onSuccess) onSuccess();
            onClose();
            setFormData({ name: '', phone: '', email: '', status: 'New', notes: '' });
        } catch (error) {
            alert("Failed to add lead: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all hover:bg-white hover:border-slate-300";
    const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1";

    const footer = (
        <>
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-lg uppercase tracking-wider">Cancel</button>
            <button type="submit" form="add-lead-form" disabled={loading} className="px-6 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg shadow-lg shadow-slate-900/20 uppercase tracking-wider disabled:opacity-50">
                {loading ? 'Adding...' : 'Add Lead'}
            </button>
        </>
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Lead" footer={footer}>
            <form id="add-lead-form" onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                    <label className={labelClass}>Client Name</label>
                    <input type="text" name="name" required className={inputClass} placeholder="e.g. John Doe" value={formData.name} onChange={handleChange} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelClass}>Phone</label>
                        <input type="tel" name="phone" className={inputClass} placeholder="+250..." value={formData.phone} onChange={handleChange} />
                    </div>
                    <div>
                        <label className={labelClass}>Email</label>
                        <input type="email" name="email" className={inputClass} placeholder="john@example.com" value={formData.email} onChange={handleChange} />
                    </div>
                </div>
                <div>
                    <label className={labelClass}>Status</label>
                    <select name="status" className={inputClass} value={formData.status} onChange={handleChange}>
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Interested">Interested</option>
                        <option value="Not Interested">Not Interested</option>
                    </select>
                </div>
                <div>
                    <label className={labelClass}>Notes</label>
                    <textarea name="notes" rows="3" className={inputClass} placeholder="Add any details about the client..." value={formData.notes} onChange={handleChange}></textarea>
                </div>
            </form>
        </Modal>
    );
}
