import React from "react";
import { FiMessageSquare, FiSearch, FiCheckCircle } from "react-icons/fi";
import { BsCurrencyDollar } from "react-icons/bs";
import { useLanguage } from "../context/LanguageContext";

export default function WhyChooseUs() {
    const { t } = useLanguage();

    const benefits = [
        {
            id: 1,
            title: t("wcu_feat1_title"),
            description: t("wcu_feat1_desc"),
            icon: <BsCurrencyDollar className="text-3xl text-blue-600" />,
        },
        {
            id: 2,
            title: t("wcu_feat2_title"),
            description: t("wcu_feat2_desc"),
            icon: <FiMessageSquare className="text-3xl text-blue-600" />,
        },
        {
            id: 3,
            title: t("wcu_feat3_title"),
            description: t("wcu_feat3_desc"),
            icon: <FiCheckCircle className="text-3xl text-blue-600" />,
        },
        {
            id: 4,
            title: t("wcu_feat4_title"),
            description: t("wcu_feat4_desc"),
            icon: <FiSearch className="text-3xl text-blue-600" />,
        },
    ];

    return (
        <section className="py-16 md:py-24 bg-gray-50/50">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 tracking-tight uppercase">
                        {t("wcu_title")} <span className="text-blue-600">zeropercent<span className="text-blue-700">commision</span></span>?
                    </h2>
                    <p className="text-base text-gray-600 leading-relaxed font-medium">
                        {t("wcu_subtitle")}
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {benefits.map((benefit) => (
                        <div
                            key={benefit.id}
                            className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 group"
                        >
                            <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-300">
                                {React.cloneElement(benefit.icon, { className: "text-2xl text-blue-600 group-hover:text-white transition-colors duration-300" })}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">
                                {benefit.title}
                            </h3>
                            <p className="text-gray-600 text-sm leading-relaxed">
                                {benefit.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
