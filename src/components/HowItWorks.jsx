import React, { useState } from 'react';
import { FiUserPlus, FiCamera, FiCheckCircle, FiArrowRight, FiBriefcase, FiSearch, FiEye, FiMessageCircle, FiMessageSquare, FiGlobe } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function HowItWorks() {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState('buyer');

    const sellerSteps = [
        {
            id: 1,
            icon: <FiMessageSquare className="text-3xl md:text-4xl text-blue-600" />,
            title: t("hiw_step1_title"),
            description: t("hiw_step1_desc"),
        },
        {
            id: 2,
            icon: <FiGlobe className="text-3xl md:text-4xl text-blue-600" />,
            title: t("hiw_step2_title"),
            description: t("hiw_step2_desc"),
        },
        {
            id: 3,
            icon: <FiCheckCircle className="text-3xl md:text-4xl text-blue-600" />,
            title: t("hiw_step3_title"),
            description: t("hiw_step3_desc"),
        }
    ];

    const buyerSteps = [
        {
            id: 1,
            icon: <FiSearch className="text-3xl md:text-4xl text-blue-600" />,
            title: t("hiw_buyer_step1_title"),
            description: t("hiw_buyer_step1_desc"),
        },
        {
            id: 2,
            icon: <FiEye className="text-3xl md:text-4xl text-blue-600" />,
            title: t("hiw_buyer_step2_title"),
            description: t("hiw_buyer_step2_desc"),
        },
        {
            id: 3,
            icon: <FiMessageCircle className="text-3xl md:text-4xl text-blue-600" />,
            title: t("hiw_buyer_step3_title"),
            description: t("hiw_buyer_step3_desc"),
        }
    ];

    const steps = activeTab === 'buyer' ? buyerSteps : sellerSteps;

    return (
        <section className="py-10 md:py-16 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                <div className="text-center mb-8 md:mb-12">
                    <span className="text-blue-200 font-bold uppercase tracking-wider text-xs md:text-sm">{t("hiw_label")}</span>
                    <h2 className="text-2xl md:text-4xl font-bold mt-2">{t("hiw_title")}</h2>
                    <p className="text-blue-100 mt-3 max-w-2xl mx-auto text-sm md:text-base">
                        {t("hiw_subtitle")}
                    </p>
                </div>

                {/* Tab Switcher */}
                <div className="flex justify-center mb-10">
                    <div className="inline-flex p-1 bg-blue-900/40 backdrop-blur-sm rounded-full border border-blue-400/20">
                        <button
                            onClick={() => setActiveTab('buyer')}
                            className={`px-4 py-1 rounded-full text-xs md:text-sm font-bold transition-all duration-300 ${
                                activeTab === 'buyer'
                                    ? 'bg-white text-blue-700 shadow-md'
                                    : 'text-blue-100 hover:text-white'
                            }`}
                        >
                            {t("hiw_buyer_tab")}
                        </button>
                        <button
                            onClick={() => setActiveTab('seller')}
                            className={`px-4 py-1 rounded-full text-xs md:text-sm font-bold transition-all duration-300 ${
                                activeTab === 'seller'
                                    ? 'bg-white text-blue-700 shadow-md'
                                    : 'text-blue-100 hover:text-white'
                            }`}
                        >
                            {t("hiw_seller_tab")}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-10 md:mb-16 relative">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-white/20 z-0"></div>

                    {steps.map((step) => (
                        <div key={step.id} className="relative z-10 flex flex-col items-center text-center animate-fadeIn">
                            <div className="w-16 h-16 md:w-24 md:h-24 bg-white rounded-full flex items-center justify-center shadow-lg mb-4 border-4 border-blue-500/30">
                                {step.icon}
                            </div>
                            <h3 className="text-lg md:text-xl font-bold mb-2">{step.title}</h3>
                            <p className="text-blue-100 leading-relaxed max-w-[200px] text-xs md:text-sm">{step.description}</p>
                        </div>
                    ))}
                </div>

                {/* CTA Section - Row Layout */}
                <div className="flex flex-row flex-wrap items-center justify-center gap-3 md:gap-6">
                    <button
                        onClick={() => navigate(activeTab === 'buyer' ? '/products' : '/create-listing')}
                        className="group relative inline-flex items-center gap-2 px-5 py-3 md:px-8 md:py-4 bg-white text-blue-700 rounded-full font-bold text-sm md:text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 whitespace-nowrap"
                    >
                        {activeTab === 'buyer' ? <FiSearch className="text-lg md:text-xl" /> : <FiCamera className="text-lg md:text-xl" />}
                        <span>{activeTab === 'buyer' ? t("hiw_cta_browse") : t("hiw_cta_publish")}</span>
                        <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </button>

                    {activeTab !== 'buyer' && (
                        <button
                            onClick={() => navigate('/signup?type=agent')}
                            className="flex items-center gap-2 bg-blue-900/40 hover:bg-blue-900/60 text-white px-5 py-3 md:px-6 md:py-4 rounded-full shadow-sm border border-blue-400/30 font-bold text-sm md:text-base transition-all whitespace-nowrap"
                        >
                            <FiBriefcase className="text-blue-200" />
                            <span>{t("hiw_cta_agent")}</span>
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}
