import React from 'react';
import Navbar from '../../components/navbar';
import Footer from '../../components/Footer';

export default function TermsOfService() {
    const sections = [
        {
            title: "1. Acceptance of Terms",
            content: "By accessing or using zeropercentcommision (the 'Platform'), you agree to comply with and be bound by these Terms of Service. If you do not agree, please do not use the Platform."
        },
        {
            title: "2. User Responsibilities",
            content: "Users are responsible for the accuracy of the information they provide. This includes property details, pricing, and contact information. zeropercentcommision is a facilitator and does not guarantee the quality or legality of listed items."
        },
        {
            title: "3. No Commission Policy",
            content: "zeropercentcommision is a commission-free platform. We do not participate in negotiations or take any percentage of the final sale price. Any fees paid on the platform are for optional premium services only."
        },
        {
            title: "4. Prohibited Activities",
            content: "Users may not post fraudulent listings, engage in harassment, or attempt to circumvent platform security. We reserve the right to suspend accounts that violate these guidelines."
        },
        {
            title: "5. Limitation of Liability",
            content: "zeropercentcommision shall not be liable for any direct, indirect, or incidental damages arising from your use of the platform or transactions conducted with other users."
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
                            Terms of <span className="text-blue-600">Service</span>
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
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-4">Questions about our terms?</h3>
                        <p className="text-slate-500 mb-8 font-medium">If you have any questions regarding these terms, please reach out to our legal team.</p>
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
