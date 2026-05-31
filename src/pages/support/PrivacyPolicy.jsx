import React from 'react';
import Navbar from '../../components/navbar';
import Footer from '../../components/Footer';

export default function PrivacyPolicy() {
    const sections = [
        {
            title: "1. Information Collection",
            content: "We collect information you provide directly to us when creating an account, listing a property, or communicating with other users. This may include your name, email, phone number, and professional credentials for agents."
        },
        {
            title: "2. Use of Information",
            content: "We use the collected information to provide and improve our services, facilitate connections between buyers and sellers, and ensure platform security. Your contact information is only shared when you explicitly choose to list a property or respond to an inquiry."
        },
        {
            title: "3. Data Protection",
            content: "We implement industry-standard security measures to protect your data. However, please be aware that no method of transmission over the internet is 100% secure."
        },
        {
            title: "4. Third-Party Services",
            content: "We may use third-party tools for analytics or messaging. These providers have their own privacy policies and are only granted access to the information necessary to perform their functions."
        },
        {
            title: "5. Your Rights",
            content: "You have the right to access, correct, or delete your personal information at any time through your account settings or by contacting our support team."
        }
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow py-24 px-6">
                <div className="max-w-4xl mx-auto w-full">
                    <div className="mb-16 text-center md:text-left">
                        <span className="text-blue-600 text-[10px] font-black uppercase tracking-[0.3em] mb-4 block">Legal Documentation</span>
                        <h1 className="text-4xl md:text-6xl font-black text-slate-900 uppercase tracking-tighter mb-6 leading-tight">
                            Privacy <span className="text-blue-600">Policy</span>
                        </h1>
                        <p className="text-slate-500 font-medium italic">Last Updated: February 17, 2026</p>
                    </div>

                    <div className="space-y-12">
                        {sections.map((section, i) => (
                            <div key={i} className="group">
                                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-4 group-hover:text-blue-600 transition-colors">
                                    {section.title}
                                </h2>
                                <p className="text-slate-500 leading-relaxed font-medium">
                                    {section.content}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-24 p-12 rounded-[3rem] bg-slate-50 border border-slate-100 text-center">
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-4">Privacy Concerns?</h3>
                        <p className="text-slate-500 mb-8 font-medium">Our data protection officer is available to answer any questions about your information.</p>
                        <a href="mailto:zpcommision@gmail.com" className="text-blue-600 font-black uppercase tracking-widest text-xs hover:text-blue-700 transition-colors">
                            zpcommision@gmail.com
                        </a>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
