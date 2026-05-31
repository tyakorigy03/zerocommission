import React, { useState } from 'react';
import Navbar from '../../components/navbar';
import Footer from '../../components/Footer';
import { FiAlertCircle, FiSend, FiFlag, FiShield, FiCpu, FiPlus } from 'react-icons/fi';

export default function ReportIssue() {
    const [category, setCategory] = useState('listing');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitting(true);
        setTimeout(() => {
            setSubmitting(false);
            setSubmitted(true);
        }, 1500);
    };

    const categories = [
        { id: 'listing', label: 'Fraudulent Listing', icon: <FiFlag /> },
        { id: 'account', label: 'Safety/Account', icon: <FiShield /> },
        { id: 'tech', label: 'Technical Issue', icon: <FiCpu /> },
        { id: 'other', label: 'Other Concern', icon: <FiPlus /> }
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow py-24 px-6 bg-slate-50">
                <div className="max-w-3xl mx-auto w-full">
                    {submitted ? (
                        <div className="bg-white p-16 rounded-[4rem] text-center shadow-2xl shadow-blue-900/5 animate-in zoom-in duration-500">
                            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto mb-8 shadow-inner">
                                <FiSend size={40} />
                            </div>
                            <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter mb-4">Report Received</h1>
                            <p className="text-slate-500 font-medium mb-10 italic">Thank you for helping us keep ZPC safe. Our team will investigate immediately.</p>
                            <a href="/" className="inline-block px-10 py-5 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-black transition-all">
                                Back to Home
                            </a>
                        </div>
                    ) : (
                        <div className="bg-white p-8 md:p-16 rounded-[4rem] shadow-2xl shadow-blue-900/5 border border-slate-100">
                            <div className="mb-12 text-center">
                                <span className="bg-rose-100 text-rose-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 inline-block">
                                    Direct Report
                                </span>
                                <h1 className="text-4xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter mb-4">
                                    Report an <span className="text-rose-600 underline decoration-rose-200">Issue</span>
                                </h1>
                                <p className="text-slate-500 font-medium">We take every report seriously. Our safety team investigates within 24 hours.</p>
                            </div>

                            <form className="space-y-8" onSubmit={handleSubmit}>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-6 ml-1 text-center md:text-left">Select Category</label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {categories.map((cat) => (
                                            <button
                                                key={cat.id}
                                                type="button"
                                                onClick={() => setCategory(cat.id)}
                                                className={`p-6 rounded-3xl border-2 flex items-center gap-4 transition-all ${category === cat.id ? 'border-rose-600 bg-rose-50 text-rose-700 shadow-lg shadow-rose-600/10' : 'border-slate-50 bg-slate-50 text-slate-500 hover:border-slate-100'}`}
                                            >
                                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${category === cat.id ? 'bg-rose-600 text-white' : 'bg-white text-slate-400'}`}>
                                                    {cat.icon}
                                                </div>
                                                <span className="font-extrabold uppercase tracking-widest text-[10px]">{cat.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-3 ml-1">Your Email</label>
                                        <input required type="email" placeholder="email@example.com" className="w-full px-8 py-5 bg-slate-50 border-2 border-transparent rounded-3xl focus:border-rose-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900 placeholder:text-slate-400" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-3 ml-1">Issue Details</label>
                                        <textarea required rows="6" placeholder="Please describe the issue in detail. If reporting a listing, include the listing ID or link if possible." className="w-full px-8 py-6 bg-slate-50 border-2 border-transparent rounded-[2.5rem] focus:border-rose-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900 placeholder:text-slate-400 resize-none"></textarea>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full bg-rose-600 hover:bg-rose-700 text-white py-6 rounded-[2.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-rose-600/30 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                                >
                                    {submitting ? 'Sending Report...' : 'Submit Report'} <FiSend />
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
