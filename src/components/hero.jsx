import React, { useState } from "react";
import { FiSearch, FiHome, FiMapPin, FiChevronDown } from "react-icons/fi";
import { BsBuildings, BsCurrencyDollar } from "react-icons/bs";
import { IoCarSportOutline } from "react-icons/io5";
import { GiIsland } from "react-icons/gi";
import { useLanguage } from "../context/LanguageContext";
import { useNavigate } from "react-router-dom";

export default function HeroSection() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("properties");
  const [searchData, setSearchData] = useState({
    location: "",
    propertyType: "",
    priceRange: "",
  });

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchData.location) params.append('location', searchData.location);
    if (searchData.propertyType) params.append('type', searchData.propertyType);
    if (searchData.priceRange) params.append('price', searchData.priceRange);
    if (activeTab) params.append('category', activeTab);

    navigate(`/products?${params.toString()}`);
  };

  const categories = [
    { id: "properties", name: t("hero_tab_property"), icon: <FiHome className="text-lg" /> },
    { id: "cars", name: t("hero_tab_cars"), icon: <IoCarSportOutline className="text-lg" /> },
    { id: "land", name: t("hero_tab_land"), icon: <GiIsland className="text-lg" /> },
  ];

  return (
    <section className="relative md:min-h-[calc(100vh-76px)] flex items-center px-4 md:px-6 overflow-x-hidden py-12 md:py-0">
      {/* Diagonal Split Background */}
      <div
        className="absolute md:block hidden inset-0 bg-gradient-to-br from-blue-600 to-blue-800"
        style={{ clipPath: "polygon(0 0, 55% 0, 45% 100%, 0 100%)" }}
      ></div>

      <div
        className="absolute md:block hidden inset-0 bg-gradient-to-br from-blue-600 to-blue-800"
        style={{ clipPath: "polygon(55% 0, 100% 0, 100% 100%, 45% 100%)" }}
      >
        <img
          src="https://www.aristocracy.london/wp-content/uploads/2019/08/the-81-rules-of-handshake-etiquette.jpg"
          alt="Real Estate"
          className="w-full h-full object-cover"
        />
      </div>
      <div
        className="absolute  md:hidden inset-0 bg-gradient-to-br from-blue-600 to-blue-800"
      >
        <img
          src="https://www.aristocracy.london/wp-content/uploads/2019/08/the-81-rules-of-handshake-etiquette.jpg"
          alt="Real Estate"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute  md:hidden inset-0 bg-gradient-to-b from-blue-950/90 via-blue-900/50 to-black/30" />
      <div className="max-w-7xl mx-auto w-full relative z-10">
        <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-center">
          {/* Left Side - CTA */}
          <div className="text-white text-center md:text-left">
            <div className="inline-block mb-3">
              <span className="bg-white/20 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wide">
                {t("hero_badge")}
              </span>
            </div>
            <h1 className="text-[1.3rem] md:text-5xl font-bold mb-4 leading-tight">
              {t("hero_headline")}
              <br />
              <span className="text-blue-200">{t("hero_headline_highlight")}</span>
            </h1>

            <p className="text-base text-blue-100 mb-6 leading-relaxed md:max-w-md">
              {t("hero_subheadline")}
            </p>

            {/* Category Tabs with Minimalist Radio UI */}
            <div className="flex flex-wrap justify-center md:justify-start gap-1.5 mb-4">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveTab(category.id)}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all ${activeTab === category.id
                    ? "bg-white text-blue-700 shadow-md"
                    : "bg-white/20 text-white hover:bg-white/30"
                    }`}
                >
                  {/* Radio circle */}
                  <div className="relative">
                    {/* Outer circle */}
                    <div className={`w-4 h-4 rounded-full border transition-colors ${activeTab === category.id
                      ? "border-blue-700"
                      : "border-white/60"
                      }`} />
                    {/* Inner dot */}
                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full transition-all ${activeTab === category.id
                      ? "bg-blue-700 scale-100"
                      : "scale-0 bg-transparent"
                      }`} />
                  </div>

                  {category.icon}
                  <span>{category.name}</span>
                </button>
              ))}
            </div>

            {/* Compact Search Form */}
            <div className="relative rounded-xl p-3 md:p-4 shadow-xl bg-white/30 backdrop-blur-xl border border-white/40 overflow-hidden mb-6">
              {/* Liquid glass highlight */}
              <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-white/40 via-white/10 to-transparent" />

              <div className="grid grid-cols-3 gap-0.5 md:gap-2 mb-3 relative z-10">
                {/* Location */}
                <div className="relative">
                  <FiMapPin className="absolute left-1 md:left-2 top-1/2 -translate-y-1/2 text-gray-700 text-[10px] md:text-sm" />
                  <input
                    type="text"
                    placeholder={t("hero_search_location")}
                    value={searchData.location}
                    onChange={(e) =>
                      setSearchData({ ...searchData, location: e.target.value })
                    }
                    className="w-full pl-5 md:pl-7 pr-1 md:pr-2 py-1.5 md:py-2 text-[9px] md:text-sm bg-white/20 backdrop-blur-md border border-white/50 rounded-lg text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {/* Type */}
                <div className="relative">
                  <BsBuildings className="absolute left-1 md:left-2 top-1/2 -translate-y-1/2 text-gray-700 text-[10px] md:text-sm" />
                  <select
                    value={searchData.propertyType}
                    onChange={(e) =>
                      setSearchData({
                        ...searchData,
                        propertyType: e.target.value,
                      })
                    }
                    className="w-full pl-5 md:pl-7 pr-4 md:pr-6 py-1.5 md:py-2 text-[9px] md:text-sm bg-white/20 backdrop-blur-md border border-white/50 rounded-lg text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                  >
                    <option value="" className="bg-white text-gray-900">
                      {t("hero_search_type")}
                    </option>
                    {activeTab === "properties" && (
                      <>
                        <option value="house">{t("hero_type_house")}</option>
                        <option value="apartment">{t("hero_type_apartment")}</option>
                        <option value="villa">{t("hero_type_villa")}</option>
                      </>
                    )}
                    {activeTab === "cars" && (
                      <>
                        <option value="sedan">{t("hero_type_sedan")}</option>
                        <option value="suv">{t("hero_type_suv")}</option>
                        <option value="truck">{t("hero_type_truck")}</option>
                      </>
                    )}
                    {activeTab === "land" && (
                      <>
                        <option value="residential">{t("hero_type_residential")}</option>
                        <option value="agricultural">{t("hero_type_agricultural")}</option>
                        <option value="commercial">{t("hero_type_commercial")}</option>
                      </>
                    )}
                  </select>
                  <FiChevronDown className="absolute right-1 md:right-2 top-1/2 -translate-y-1/2 text-gray-700 text-[10px] md:text-sm pointer-events-none" />
                </div>

                {/* Price Range */}
                <div className="relative">
                  <BsCurrencyDollar className="absolute left-1 md:left-2 top-1/2 -translate-y-1/2 text-gray-700 text-[10px] md:text-sm" />
                  <select
                    value={searchData.priceRange}
                    onChange={(e) =>
                      setSearchData({ ...searchData, priceRange: e.target.value })
                    }
                    className="w-full pl-5 md:pl-7 pr-4 md:pr-6 py-1.5 md:py-2 text-[9px] md:text-sm bg-white/20 backdrop-blur-md border border-white/50 rounded-lg text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                  >
                    <option value="" className="bg-white text-gray-900">
                      {t("hero_search_price")}
                    </option>
                    <option value="0-50000000">0 - 50M RWF</option>
                    <option value="50000000-100000000">50M - 100M RWF</option>
                    <option value="100000000-500000000">100M - 500M RWF</option>
                    <option value="500000000+">500M+ RWF</option>
                  </select>
                  <FiChevronDown className="absolute right-1 md:right-2 top-1/2 -translate-y-1/2 text-gray-700 text-[10px] md:text-sm pointer-events-none" />
                </div>
              </div>

              {/* Search Button */}
              <button
                onClick={handleSearch}
                className="relative z-10 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1.5 md:py-2.5 px-4 rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1 md:gap-2 text-[10px] md:text-sm"
              >
                <FiSearch />
                <span>{t("hero_search_btn")}</span>
              </button>
            </div>
          </div>
          {/* Mobile Stats (scrolling with content, not fixed) */}
          <div className="md:hidden w-full  px-4">
            <div className="bg-gradient-to-r from-blue-600/90 to-blue-800/90 backdrop-blur-xl border border-white/20 rounded-2xl shadow-xl overflow-hidden">
              <div className="grid grid-cols-4 divide-x divide-white/20">
                <div className="text-center py-3 px-0.5">
                  <p className="text-lg md:text-5xl font-bold text-white mb-1">10K+</p>
                  <p className="text-[8px] md:text-lg font-medium text-blue-100 uppercase tracking-tighter">{t("hero_stat_listings")}</p>
                </div>
                <div className="text-center py-3 px-0.5">
                  <p className="text-lg md:text-5xl font-bold text-white mb-1">5K+</p>
                  <p className="text-[8px] md:text-lg font-medium text-blue-100 uppercase tracking-tighter">{t("hero_stat_users")}</p>
                </div>
                <div className="text-center py-3 px-0.5">
                  <p className="text-lg md:text-5xl font-bold text-white mb-1">0%</p>
                  <p className="text-[8px] md:text-lg font-medium text-blue-100 uppercase tracking-tighter">{t("hero_stat_commission")}</p>
                </div>
                <div className="text-center py-3 px-0.5">
                  <p className="text-lg md:text-5xl font-bold text-white mb-1">24/7</p>
                  <p className="text-[8px] md:text-lg font-medium text-blue-100 uppercase tracking-tighter">{t("hero_stat_support")}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="md:flex-1 hidden md:flex justify-center items-center ">
            {/* Right Side */}
            <div className="overflow-hidden rounded-xl shadow-xl ">
              {/* Overlay Stats with liquid glass */}
              <div className="rounded-xl p-6 shadow-xl bg-black/30 backdrop-blur-xl border border-blue-500/10">
                <div className="grid grid-cols-4 md:grid-cols-2 text-white">
                  <div className="text-center p-4  md:border-b md:border-r border-white/50">
                    <p className="text-xl md:text-5xl font-bold">10K+</p>
                    <p className="text-sm md:text-lg">{t("hero_stat_listings")}</p>
                  </div>
                  <div className="text-center p-4 md:border-b   border-white/50">
                    <p className="text-xl md:text-5xl font-bold">5K+</p>
                    <p className="text-sm md:text-lg">{t("hero_stat_users")}</p>
                  </div>
                  <div className="text-center p-4 md:border-r border-white/50">
                    <p className="text-xl md:text-5xl font-bold">0%</p>
                    <p className="text-sm md:text-lg">{t("hero_stat_commission")}</p>
                  </div>
                  <div className="text-center p-4">
                    <p className="text-xl md:text-5xl font-bold">24/7</p>
                    <p className="text-sm md:text-lg">{t("hero_stat_support")}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
