import React, { useState } from 'react';
import Navbar from '../../components/navbar';
import Footer from '../../components/Footer';
import { FiSearch, FiHelpCircle, FiBookOpen, FiShield, FiMessageCircle, FiChevronDown, FiPlus, FiMinus } from 'react-icons/fi';

export default function HelpCenter() {
    const [openFaq, setOpenFaq] = useState(null);

    const categories = [
        { icon: <FiBookOpen />, title: "Getting Started", desc: "Learn the basics of listing and buying on ZPC." },
        { icon: <FiShield />, title: "Safety & Trust", desc: "How we verify users and keep the platform secure." },
        { icon: <FiMessageCircle />, title: "Messaging", desc: "Best practices for communicating with buyers/sellers." },
        { icon: <FiHelpCircle />, title: "Account", desc: "Managing your profile, roles, and settings." }
    ];

    const faqs = [
        {
            q: "How does the zero-commission model work?",
            a: "We connect buyers and sellers directly. Unlike traditional platforms, we don't take a percentage of the sale. We offer optional premium concierge services if you need help with photography or publishing."
        },
        {
            q: "Is it safe to meet buyers in person?",
            a: "We recommend meeting in public, well-lit places during daylight hours. Our 'Safety Tips' section provides a comprehensive guide on how to conduct safe transactions."
        },
        {
            q: "How do I become a verified agent?",
            a: "You can sign up as an agent using the 'Become Agent' link. Verification requires submitting official ID and professional credentials, which our team reviews manually."
        },
        {
            q: "What is the Concierge service?",
            a: "Our Concierge service handles everything for you: from taking professional photos to writing SEO-optimized descriptions and managing the publishing across our network."
        }
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow">
                {/* Hero / Search */}
                <section className="bg-slate-900 py-20 px-6 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600/20 to-indigo-900/40"></div>
                    <div className="relative z-10 max-w-3xl mx-auto">
                        <span className="text-blue-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4 block">Support Hub</span>
                        <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter mb-8 leading-[0.9]">
                            How can we <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-teal-200 italic">Help You?</span>
                        </h1>

                        <div className="relative group max-w-2xl mx-auto">
                            <FiSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Search articles, guides, or keywords..."
                                className="w-full pl-16 pr-8 py-5 bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl text-white placeholder:text-slate-400 outline-none focus:ring-4 focus:ring-blue-500/20 transition-all font-bold"
                            />
                        </div>
                    </div>
                </section>

                {/* Categories */}
                <section className="py-24 px-6 max-w-7xl mx-auto w-full">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {categories.map((cat, i) => (
                            <div key={i} className="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:border-blue-200 transition-all hover:shadow-2xl hover:shadow-blue-900/5 group">
                                <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-blue-600 mb-6 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                                    {cat.icon}
                                </div>
                                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-3">{cat.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed font-medium">{cat.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQs */}
                <section className="py-24 bg-slate-50 px-6">
                    <div className="max-w-3xl mx-auto w-full">
                        <div className="text-center mb-16">
                            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-widest mb-4">Frequently Asked Questions</h2>
                            <p className="text-slate-500 font-medium">Quick answers to the most common inquiries.</p>
                        </div>

                        <div className="space-y-4">
                            {faqs.map((faq, i) => (
                                <div key={i} className="bg-white rounded-3xl border border-slate-200 overflow-hidden transition-all">
                                    <button
                                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                        className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                                    >
                                        <span className="font-bold text-slate-900 text-lg pr-8">{faq.q}</span>
                                        <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${openFaq === i ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                            {openFaq === i ? <FiMinus /> : <FiPlus />}
                                        </div>
                                    </button>
                                    <div className={`transition-all duration-300 ease-in-out ${openFaq === i ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
                                        <div className="px-8 pb-8 text-slate-500 leading-relaxed font-medium border-t border-slate-50 pt-6">
                                            {faq.a}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Still need help? */}
                <section className="py-24 px-6 text-center">
                    <div className="max-w-2xl mx-auto rounded-[3rem] bg-gradient-to-br from-blue-700 to-indigo-900 p-12 text-white shadow-2xl shadow-blue-900/20">
                        <h2 className="text-3xl font-black uppercase tracking-tighter mb-4 leading-tight">Can't find what <br /> you're looking for?</h2>
                        <p className="text-blue-100/70 mb-10 font-medium">Our executive support team is ready to assist you directly.</p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <a href="tel:0784898239" className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">
                                Call Support
                            </a>
                            <a href="/report-issue" className="px-8 py-4 bg-blue-600/40 backdrop-blur-md border border-white/20 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-600/60 active:scale-95 transition-all">
                                Message Us
                            </a>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
