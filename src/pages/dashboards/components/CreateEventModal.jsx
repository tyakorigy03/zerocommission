import React, { useState } from 'react';
import { FiX, FiCalendar, FiMapPin, FiDollarSign, FiType, FiAlignLeft } from 'react-icons/fi';
import { Modal } from './DashboardComponents';
import { supabase } from '../../../lib/supabase';

export default function CreateEventModal({ isOpen, onClose, onSuccess }) {

    const [formData, setFormData] = useState({
        title: '',
        type: 'Training',
        event_date: '',
        location: '',
        description: '',
        budget: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            console.log("Creating event:", formData);
            const { error } = await supabase
                .from('events')
                .insert([formData]);

            if (error) throw error;

            if (onSuccess) onSuccess();
            onClose();
            setFormData({ title: '', type: 'Training', event_date: '', location: '', description: '', budget: '' });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Tactical Input Styles
    const inputClass = "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all hover:bg-white hover:border-slate-300";
    const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 ml-1";

    const footer = (
        <>
            <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors uppercase tracking-wider"
            >
                Cancel
            </button>
            <button
                type="submit"
                form="create-event-form"
                disabled={loading}
                className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-lg shadow-slate-900/20 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider flex items-center gap-2"
            >
                {loading ? 'Scheduling...' : 'Schedule Event'}
            </button>
        </>
    );

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Schedule New Event"
            size="lg"
            footer={footer}
        >
            <form id="create-event-form" onSubmit={handleSubmit} className="space-y-5 p-6 text-left">
                <div>
                    <label className={labelClass}>
                        <FiType className="text-slate-400" /> Event Title
                    </label>
                    <input
                        type="text"
                        name="title"
                        required
                        className={inputClass}
                        placeholder="e.g. Q1 Agent Training Session"
                        value={formData.title}
                        onChange={handleChange}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelClass}>
                            <FiCalendar className="text-slate-400" /> Event Type
                        </label>
                        <div className="relative">
                            <select
                                name="type"
                                className={inputClass}
                                value={formData.type}
                                onChange={handleChange}
                            >
                                <option value="Training">Training Session</option>
                                <option value="Meeting">Team Meeting</option>
                                <option value="Launch">Product Launch</option>
                                <option value="Deadline">Deadline</option>
                                <option value="Social">Social / Networking</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>
                            <FiCalendar className="text-slate-400" /> Date & Time
                        </label>
                        <input
                            type="datetime-local"
                            name="event_date"
                            required
                            className={inputClass}
                            value={formData.event_date}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>
                        <FiMapPin className="text-slate-400" /> Location / Link
                    </label>
                    <input
                        type="text"
                        name="location"
                        className={inputClass}
                        placeholder="e.g. Kigali Convention Center OR Zoom Link"
                        value={formData.location}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        <FiDollarSign className="text-slate-400" /> Budget / Price
                    </label>
                    <div className="relative">
                        <span className="absolute left-4 top-2.5 text-slate-400 text-xs font-bold">RWF</span>
                        <input
                            type="number"
                            name="budget"
                            className={`${inputClass} pl-12`}
                            placeholder="0.00"
                            value={formData.budget}
                            onChange={handleChange}
                        />
                    </div>
                    <p className="text-[9px] text-slate-400 mt-1 font-bold ml-1 uppercase tracking-wide">Estimated budget for this event</p>
                </div>

                <div>
                    <label className={labelClass}>
                        <FiAlignLeft className="text-slate-400" /> Description / Notes
                    </label>
                    <textarea
                        name="description"
                        className={`${inputClass} min-h-[100px] resize-none`}
                        placeholder="Detailed agenda or notes..."
                        value={formData.description}
                        onChange={handleChange}
                    ></textarea>
                </div>
            </form>
        </Modal>
    );
}
