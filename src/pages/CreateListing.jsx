import React from 'react';
import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import { FiPhone, FiCheckCircle, FiShield, FiCamera, FiEdit3, FiTrendingUp } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

export default function CreateListing() {
    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow">
                {/* Hero Section - Redesigned with Unique Tweeks */}
                <section className="relative bg-white md:min-h-[calc(100vh-76px)] flex items-center px-6 overflow-x-hidden py-12 md:py-0">
                    {/* Unique Gradient Background */}
                    <div
                        className="absolute md:block hidden inset-0 bg-gradient-to-br from-indigo-700 via-blue-800 to-slate-900"
                        style={{ clipPath: "polygon(0 0, 52% 0, 48% 100%, 0 100%)" }}
                    ></div>

                    <div
                        className="absolute md:block hidden inset-0 bg-slate-900"
                        style={{ clipPath: "polygon(52% 0, 100% 0, 100% 100%, 48% 100%)" }}
                    >
                        {/* More relevant imagery: Professional office/creative context */}
                        <img
                            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2069"
                            alt="Professional Concierge"
                            className="w-full h-full object-cover opacity-60 mix-blend-overlay"
                        />

                        {/* Floating Status Badge (Desktop) */}
                        <div className="absolute top-1/2 right-[10%] -translate-y-1/2 bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl shadow-2xl animate-in fade-in zoom-in duration-1000">
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]"></div>
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Live Concierge</span>
                                </div>
                                <p className="text-2xl font-black text-white leading-tight uppercase tracking-tighter">Expert Help <br /> <span className="text-blue-400">Available Now</span></p>
                                <div className="flex -space-x-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-200 overflow-hidden">
                                            <img src={`https://i.pravatar.cc/100?u=${i + 10}`} alt="Team Member" />
                                        </div>
                                    ))}
                                    <div className="w-8 h-8 rounded-full border-2 border-slate-900 bg-blue-600 flex items-center justify-center text-[8px] font-black text-white">+5</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="absolute md:hidden inset-0 bg-gradient-to-br from-indigo-800 to-slate-950">
                        <img
                            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2069"
                            alt="Concierge Service"
                            className="w-full h-full object-cover opacity-30"
                        />
                    </div>
                    <div className="absolute md:hidden inset-0 bg-gradient-to-b from-transparent via-slate-950/80 to-slate-950" />

                    <div className="max-w-7xl mx-auto w-full relative z-10 px-0">
                        <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-center text-white text-center md:text-left">
                            <div className="max-w-xl animate-in slide-in-from-left duration-1000">
                                <div className="flex items-center justify-center md:justify-start gap-3 mb-6">
                                    <span className="bg-blue-500/10 backdrop-blur-md border border-blue-500/30 text-blue-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                                        Premium Concierge
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                        <span className="text-[9px] font-black uppercase tracking-widest text-green-400 opacity-80">Online</span>
                                    </div>
                                </div>
                                <h1 className="text-4xl md:text-7xl font-black mb-6 leading-[0.9] uppercase tracking-tighter">
                                    Don't List <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300 italic">Just Call Us.</span>
                                </h1>
                                <p className="text-base text-slate-300 mb-10 leading-relaxed font-medium md:max-w-md">
                                    Our executive team handles everything: professional photography, pricing strategy, and high-impact publishing.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-5 justify-center md:justify-start">
                                    <a
                                        href="tel:0784898239"
                                        className="group px-8 py-4 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl hover:-translate-y-1"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center group-hover:bg-blue-700 transition-colors">
                                            <FiPhone className="text-white" size={16} />
                                        </div>
                                        Call Us
                                    </a>
                                    <a
                                        href="https://wa.me/250784898239"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-8 py-4 bg-slate-800/40 backdrop-blur-xl border border-white/10 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-95 hover:bg-slate-800/60"
                                    >
                                        <FaWhatsapp className="text-[#25D366]" size={20} />
                                        WhatsApp
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features / Process */}
                <section className="py-24 bg-white">
                    <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            {[
                                {
                                    icon: <FiCamera className="text-blue-600" size={32} />,
                                    title: "Pro Photography",
                                    desc: "Our team visits your property to capture high-resolution imagery that sells."
                                },
                                {
                                    icon: <FiEdit3 className="text-blue-600" size={32} />,
                                    title: "SEO Optimization",
                                    desc: "We write compelling descriptions and titles to ensure your listing ranks high."
                                },
                                {
                                    icon: <FiTrendingUp className="text-blue-600" size={32} />,
                                    title: "Multi-Platform",
                                    desc: "Your listing goes live on our premium web platform and social media channels."
                                }
                            ].map((feature, i) => (
                                <div key={i} className="p-8 rounded-3xl border border-slate-100 hover:border-blue-100 transition-all group">
                                    <div className="mb-6 p-4 bg-slate-50 rounded-2xl w-fit group-hover:bg-blue-50 transition-colors">
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-4">{feature.title}</h3>
                                    <p className="text-slate-500 leading-relaxed font-medium">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Trust Section */}
                <section className="py-24 bg-slate-50">
                    <div className="max-w-[1400px] mx-auto px-4 md:px-6 text-center">
                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-widest mb-12">Why Trust Us?</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            {[
                                { label: "Verified Only", icon: <FiShield /> },
                                { label: "No Commission", icon: <FiCheckCircle /> },
                                { label: "Direct Access", icon: <FiCheckCircle /> },
                                { label: "Expert Support", icon: <FiCheckCircle /> }
                            ].map((item, i) => (
                                <div key={i} className="flex flex-col items-center gap-2">
                                    <div className="text-blue-600 text-2xl mb-2">{item.icon}</div>
                                    <span className="text-[10px] uppercase font-black tracking-widest text-slate-400">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Staff Section */}
                <section className="py-24 bg-white border-t border-slate-100">
                    <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                        <div className="mb-16 text-center md:text-left">
                            <span className="text-blue-600 text-[10px] font-black uppercase tracking-[0.3em] mb-4 block">Our Team</span>
                            <h2 className="text-3xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter">Executive <span className="text-blue-600">Personnel</span></h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { name: "Joshua", role: "CEO", tel: "0784898239", color: "blue" },
                                { name: "Dusabimana Juvenal", role: "Manager", tel: "0780695489", color: "indigo" },
                                { name: "Mukandayishimiye Laurance", role: "Accountant", tel: "0783075094", color: "slate" }
                            ].map((staff, i) => (
                                <div key={i} className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 hover:border-blue-200 transition-all hover:shadow-2xl hover:shadow-blue-900/5 group">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className={`w-16 h-16 rounded-2xl bg-${staff.color}-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-${staff.color}-600/20`}>
                                            {staff.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-1">{staff.role}</p>
                                            <h3 className="text-xl font-bold text-slate-900 tracking-tight">{staff.name}</h3>
                                        </div>
                                    </div>
                                    <a
                                        href={`tel:${staff.tel}`}
                                        className="flex items-center gap-3 text-slate-500 hover:text-blue-600 transition-colors font-bold text-sm"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                                            <FiPhone size={16} />
                                        </div>
                                        {staff.tel}
                                    </a>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
