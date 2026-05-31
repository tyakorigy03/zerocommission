import React, { useState } from 'react';
import { Modal } from './DashboardComponents';
import { supabase } from '../../../lib/supabase';

export default function AddTaskModal({ isOpen, onClose, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        due_date: '',
        is_urgent: false
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { error } = await supabase
                .from('tasks')
                .insert([formData]);

            if (error) throw error;

            if (onSuccess) onSuccess();
            onClose();
            setFormData({ title: '', description: '', due_date: '', is_urgent: false });
        } catch (error) {
            alert("Failed to add task: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all";
    const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1";

    const footer = (
        <>
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Cancel</button>
            <button type="submit" form="add-task-form" disabled={loading} className="px-6 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg shadow-lg shadow-slate-900/20 uppercase tracking-wider">
                {loading ? 'Saving...' : 'Create Task'}
            </button>
        </>
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Create New Task" footer={footer}>
            <form id="add-task-form" onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                    <label className={labelClass}>Task Title</label>
                    <input type="text" name="title" required className={inputClass} placeholder="e.g. Call client for follow-up" value={formData.title} onChange={handleChange} />
                </div>
                <div>
                    <label className={labelClass}>Due Date & Time</label>
                    <input type="datetime-local" name="due_date" className={inputClass} value={formData.due_date} onChange={handleChange} />
                </div>
                <div>
                    <label className={labelClass}>Description</label>
                    <textarea name="description" rows="3" className={inputClass} placeholder="Task details..." value={formData.description} onChange={handleChange}></textarea>
                </div>
                <div className="flex items-center gap-3 p-3 bg-rose-50 border border-rose-100 rounded-xl">
                    <input type="checkbox" name="is_urgent" id="is_urgent" className="w-4 h-4 rounded border-rose-300 text-rose-600 focus:ring-rose-500" checked={formData.is_urgent} onChange={handleChange} />
                    <label htmlFor="is_urgent" className="text-xs font-bold text-rose-700 uppercase tracking-wider">Mark as Urgent Priority</label>
                </div>
            </form>
        </Modal>
    );
}
