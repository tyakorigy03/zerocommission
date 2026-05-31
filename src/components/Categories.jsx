import React from "react";
import { useNavigate } from "react-router-dom";
import { FiHome, FiKey, FiChevronRight } from "react-icons/fi";
import { BsBuildings, BsShop, BsLaptop } from "react-icons/bs";
import { IoCarSportOutline } from "react-icons/io5";
import { GiIsland } from "react-icons/gi";
import { useLanguage } from "../context/LanguageContext";

export default function Categories() {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const categories = [
        {
            id: 1,
            title: t("cat_property"),
            slug: "properties",
            icon: <FiHome className="text-lg text-white" />,
            subCategories: ["Sale", "Rent", "Apartments", "Land"],
        },
        {
            id: 2,
            title: t("cat_cars"),
            slug: "vehicles",
            icon: <IoCarSportOutline className="text-lg text-white" />,
            subCategories: ["Cars", "Rentals", "Bikes", "Parts"],
        },
        {
            id: 3,
            title: t("cat_electronics"),
            slug: "electronics",
            icon: <BsLaptop className="text-lg text-white" />,
            subCategories: ["Laptop", "Phone", "Tablet", "Camera"],
        },
        {
            id: 4,
            title: t("cat_other"),
            slug: "commercial",
            icon: <BsShop className="text-lg text-white" />,
            subCategories: ["Office", "Shop", "Warehouse", "Space"],
        },
        {
            id: 5,
            title: t("cat_land"),
            slug: "land",
            icon: <GiIsland className="text-lg text-white" />,
            subCategories: ["Plots", "Farm", "Industrial", "Res."],
        },
        {
            id: 6,
            title: t("cat_furniture"),
            slug: "furnished",
            icon: <FiKey className="text-lg text-white" />,
            subCategories: ["Short-Stay", "Holiday", "Serviced"],
        },
    ];

    const handleCategoryClick = (category) => {
        navigate(`/products?category=${category.slug}`);
    };

    return (
        <section className="py-6 bg-gray-50/50 border-t border-gray-100">

            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                <div className="flex items-center justify-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-800">{t("cat_title")}</h2>
                </div>
                {/* Mobile View: Simple Stacked List */}
                <div className="md:hidden flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50 overflow-hidden">
                    {categories.map((category) => (
                        <div
                            key={category.id}
                            onClick={() => handleCategoryClick(category)}
                            className="flex items-center justify-between p-3 active:bg-blue-50 cursor-pointer group transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                {/* Hero Gradient Icon for Mobile */}
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-600/90 to-blue-800/90 flex items-center justify-center shadow-sm">
                                    {category.icon}
                                </div>
                                <span className="font-semibold text-sm text-gray-800 group-hover:text-blue-700 transition-colors">{category.title}</span>
                            </div>
                            <FiChevronRight className="text-gray-300 text-sm group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                        </div>
                    ))}
                </div>

                {/* Desktop View: 6-Column Grid */}
                <div className="hidden md:grid grid-cols-3 lg:grid-cols-6 gap-3">
                    {categories.map((category) => (
                        <div
                            key={category.id}
                            onClick={() => handleCategoryClick(category)}
                            className="bg-white border border-gray-200/60 rounded-xl p-3 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col group cursor-pointer h-full"
                        >
                            {/* Header: Gradient Icon + Title */}
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-600/90 to-blue-800/90 flex items-center justify-center shadow-md group-hover:shadow-blue-200 transition-shadow">
                                    {category.icon}
                                </div>
                                <h3 className="font-bold text-sm text-gray-800 group-hover:text-blue-700 transition-colors">{category.title}</h3>
                            </div>

                            {/* Sub Categories List (Compact) */}
                            <div className="mb-3 text-[11px] text-gray-500 font-medium leading-relaxed overflow-hidden whitespace-nowrap text-ellipsis">
                                {category.subCategories.map((sub, index) => (
                                    <span key={index} className="inline">
                                        <span className="hover:text-blue-600 hover:underline cursor-pointer">
                                            {sub}
                                        </span>

                                        {index < category.subCategories.length - 1 && (
                                            <span className="text-gray-300 mx-1">•</span>
                                        )}
                                    </span>
                                ))}
                            </div>


                            {/* Footer Link */}
                            <div className="mt-auto border-t border-gray-50 pt-2 flex justify-end">
                                <span className="text-[10px] font-bold text-blue-600 group-hover:text-blue-800 uppercase tracking-wide flex items-center gap-1">
                                    View All <FiChevronRight />
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
