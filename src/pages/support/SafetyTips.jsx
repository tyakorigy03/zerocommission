import React from 'react';
import Navbar from '../../components/navbar';
import Footer from '../../components/Footer';
import { FiShield, FiUserCheck, FiMapPin, FiClock, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';

export default function SafetyTips() {
    const categories = [
        {
            title: "For Sellers",
            icon: <FiUserCheck />,
            tips: [
                "Verify the buyer's identity before sharing exact locations.",
                "Meet in public places during daylight hours.",
                "Avoid releasing property keys or original documents before full payment is confirmed.",
                "Keep a record of all communications within our platform."
            ]
        },
        {
            title: "For Buyers",
            icon: <FiShield />,
            tips: [
                "Never send money before physically inspecting the property.",
                "Verify the owner's legal documents and property titles.",
                "Ensure price transparency - if a deal seems too good to be true, be cautious.",
                "Meet with the seller or authorized agent in person."
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow">
                {/* Hero */}
                <section className="bg-slate-900 py-24 px-6 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px] -mr-64 -mt-64"></div>
                    <div className="relative z-10 max-w-3xl mx-auto">
                        <span className="text-red-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4 block">Trust & Security</span>
                        <h1 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter mb-8 leading-[0.9]">
                            Stay <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-300 italic">Safe</span> <br /> on ZPC.
                        </h1>
                        <p className="text-slate-400 font-medium max-w-xl mx-auto">
                            Your security is our top priority. Follow these essential guidelines to ensure every transaction is smooth and secure.
                        </p>
                    </div>
                </section>

                {/* Tips Grid */}
                <section className="py-24 px-6 max-w-7xl mx-auto w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {categories.map((cat, i) => (
                            <div key={i} className="bg-slate-50 p-12 rounded-[3.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-12 text-blue-600/5 group-hover:text-blue-600/10 transition-colors">
                                    {React.cloneElement(cat.icon, { size: 120 })}
                                </div>
                                <div className="relative z-10">
                                    <div className="flex items-center gap-4 mb-10">
                                        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                                            {cat.icon}
                                        </div>
                                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{cat.title}</h2>
                                    </div>
                                    <div className="space-y-6">
                                        {cat.tips.map((tip, j) => (
                                            <div key={j} className="flex gap-4">
                                                <FiCheckCircle className="text-green-500 shrink-0 mt-1" />
                                                <p className="text-slate-600 font-medium leading-relaxed">{tip}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Warning Banner */}
                <section className="py-24 px-6 bg-rose-50 border-y border-rose-100">
                    <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-10">
                        <div className="w-24 h-24 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0 shadow-inner">
                            <FiAlertTriangle size={40} />
                        </div>
                        <div className="text-center md:text-left">
                            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-3">Report Suspicious Activity</h3>
                            <p className="text-slate-600 font-medium leading-relaxed mb-6">
                                If a user asks for upfront payment via unverified channels, or if a listing looks fraudulent, report it immediately to our executive team.
                            </p>
                            <a href="/report-issue" className="text-rose-600 font-black uppercase tracking-widest text-xs hover:text-rose-700 transition-colors flex items-center gap-2 justify-center md:justify-start">
                                Report Now <FiAlertTriangle />
                            </a>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
