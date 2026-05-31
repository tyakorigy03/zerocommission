import { ChevronRight, Menu } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import {
  FiSearch,
  FiChevronDown,
  FiUser,
  FiHome,
  FiGrid,
  FiLogOut,
  FiPackage,
  FiX,
  FiCamera,
  FiCheck,
  FiLogIn,
} from "react-icons/fi";
import { useUser } from "../context/UserContext";
import { useLanguage } from "../context/LanguageContext";
import { Link, useLocation, useNavigate } from "react-router-dom";

const LANGUAGES = [
  { code: "en", label: "English", flag: "https://flagcdn.com/w320/us.png", short: "EN" },
  { code: "rw", label: "Kinyarwanda", flag: "https://flagcdn.com/w320/rw.png", short: "RW" },
  { code: "fr", label: "Français", flag: "https://flagcdn.com/w320/fr.png", short: "FR" },
];

export default function Navbar() {
  const { user, logout } = useUser();
  const { language, setLanguage, t } = useLanguage();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const langRef = useRef(null);

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const navItem = (path) =>
    `px-3 py-1 rounded-3xl cursor-pointer transition
     ${pathname === path
      ? "bg-white text-blue-900 shadow"
      : "text-gray-600 hover:text-blue-900"
    }`;

  const handleNavigation = (path) => {
    navigate(path);
    setIsSidebarOpen(false);
  };

  // Close language dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isSidebarOpen]);

  return (
    <>
      <header className="py-2 px-4 md:px-6 flex justify-between items-center shadow-xl sticky top-0 z-20 bg-white/30 backdrop-blur-xl ">
        {/* Left Side - Logo */}
        <Link to={'/'} className="flex items-center gap-4 md:gap-6">
          <img src="/logo.png" className="w-26 md:w-38" alt="zeropercentcommision" />
        </Link>
        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-6">
          <nav className="bg-blue-200/70 border border-blue-300 px-2 py-1 rounded-3xl">
            <ul className="flex gap-2 font-semibold">
              <li onClick={() => navigate("/")} className={navItem("/")}>
                {t("nav_home")}
              </li>
              <li onClick={() => navigate("/products")} className={navItem("/products")}>
                {t("nav_products")}
              </li>
              <li onClick={() => navigate("/create-listing")} className={`${navItem("/create-listing")} flex items-center gap-1.5 text-blue-700`}>
                <FiCamera className="text-lg" /> {t("nav_publish")}
              </li>
            </ul>
          </nav>
        </div>

        {/* Right Side Icons - Always Visible */}
        <div className="flex items-center gap-3 md:gap-6 text-gray-700">

          {/* Language Selector - Functional Dropdown */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setIsLangOpen((prev) => !prev)}
              className="flex items-center gap-1 cursor-pointer hover:text-blue-700 transition"
              aria-label="Select language"
            >
              <img
                src={currentLang.flag}
                alt={currentLang.short}
                className="w-4 h-3 md:w-5 md:h-4 object-cover rounded-sm"
              />
              <span className="text-sm md:text-base font-medium">{currentLang.short}</span>
              <FiChevronDown
                className={`text-xs md:text-sm transition-transform duration-200 ${isLangOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isLangOpen && (
              <div className="absolute right-0 top-9 w-44 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setIsLangOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-blue-50 ${language === lang.code ? "bg-blue-50 text-blue-700" : "text-gray-700"
                      }`}
                  >
                    <img
                      src={lang.flag}
                      alt={lang.short}
                      className="w-5 h-4 object-cover rounded-sm flex-shrink-0"
                    />
                    <span className="flex-1 text-left">{lang.label}</span>
                    {language === lang.code && (
                      <FiCheck className="text-blue-600 text-sm flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>


          {/* Profile Dropdown or Login - Desktop Only */}
          <div className="hidden md:block relative">
            {user ? (
              <>
                <div
                  className="flex items-center gap-2 border border-gray-300 px-1 py-1 rounded-3xl cursor-pointer hover:border-blue-700"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                >
                  {user?.avatar ? (
                    <img src={user.avatar} className="w-8 h-8 rounded-full border border-blue-500" alt="Avatar" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 text-white flex items-center justify-center font-semibold cursor-pointer">
                      {user?.full_name?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div>
                    <ChevronRight className="text-blue-900" />
                  </div>
                </div>
                {isProfileOpen && (
                  <div className="absolute right-0 top-12 w-70 bg-white rounded-3xl shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <p className="text-xs font-bold text-blue-600 uppercase mb-1">
                        {user?.role || 'Guest'} Info
                      </p>
                      <p className="text-sm font-bold text-gray-800 truncate">
                        {user?.email || 'Not signed in'}
                      </p>
                    </div>
                    <div className="py-2">
                    </div>
                    <div className="py-2 border-t border-gray-200">
                      <p className="px-4 text-xs font-bold text-gray-400 uppercase mb-2">
                        {t("nav_management")}
                      </p>
                      <div onClick={() => navigate('/dashboard')} className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                        <FiGrid className="text-green-600" />
                        <span className="font-semibold text-gray-700">
                          {t("nav_seller_dashboard")}
                        </span>
                      </div>
                    </div>
                    <div className="py-2 border-t border-gray-200">
                      <div onClick={handleLogout} className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                        <FiLogOut className="text-red-500" />
                        <span className="font-semibold text-red-500">{t("nav_logout")}</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-6 py-2 bg-blue-600 text-white rounded-3xl font-bold text-sm hover:bg-blue-700 transition shadow-md flex items-center gap-2"
              >
                <FiLogIn className="text-lg" /> {t("nav_login")}
              </button>
            )}
          </div>


          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden p-2 rounded-full hover:bg-blue-100 transition ml-1"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5 md:w-6 md:h-6 text-blue-900" />
          </button>
        </div>
      </header>

      {/* Creative Sidebar for Mobile */}
      <div
        className={`fixed inset-0 z-40 transition-all duration-300 ease-in-out lg:hidden ${isSidebarOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
          }`}
      >
        {/* Backdrop */}
        <div
          className={`absolute inset-0  backdrop-blur-sm`}
          onClick={() => setIsSidebarOpen(false)}
        />

        {/* Sidebar Content - Right Side */}
        <div
          className={`absolute flex flex-col right-0 top-0 h-full w-72 bg-white shadow-2xl transform transition-transform duration-300 ease-out ${isSidebarOpen ? "translate-x-0" : "translate-x-full"
            }`}
        >
          {/* Sidebar Header */}
          <div className="p-5 border-b border-gray-100 bg-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center shadow-md overflow-hidden">
                  {user?.avatar ? (
                    <img src={user.avatar} className="w-full h-full object-cover" alt="avatar" />
                  ) : (
                    <span className="text-white font-bold text-base">{user?.full_name?.charAt(0) || 'U'}</span>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-sm truncate max-w-[130px]">{user?.full_name || 'Guest'}</h3>
                  <p className="text-xs text-gray-500 truncate max-w-[130px]">
                    {user?.email || 'Sign in to access more features'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-full hover:bg-blue-100 transition"
                aria-label="Close menu"
              >
                <FiX className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-4 scrollbar-none">
            {/* Auth Button for Guest */}
            {!user && (
              <div className="px-5 mb-6">
                <button
                  onClick={() => handleNavigation("/login")}
                  className="w-full flex items-center justify-center gap-2 p-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-md"
                >
                  <FiLogOut className="rotate-180" /> {t("nav_sign_in")}
                </button>
              </div>
            )}

            {/* Language Switcher in Sidebar */}
            <div className="px-5 pb-4">
              <h4 className="text-xs font-bold text-blue-600 uppercase mb-3 tracking-wider">
                Language
              </h4>
              <div className="flex gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${language === lang.code
                        ? "bg-blue-600 text-white border-blue-600 shadow"
                        : "bg-white text-gray-700 border-blue-100 hover:bg-blue-50"
                      }`}
                  >
                    <img src={lang.flag} alt={lang.short} className="w-4 h-3 object-cover rounded-sm" />
                    {lang.short}
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation Links */}
            <div className="px-5 pb-4">
              <h4 className="text-xs font-bold text-blue-600 uppercase mb-3 tracking-wider">
                {t("nav_browse")}
              </h4>
              <nav className="space-y-1.5">
                <button
                  onClick={() => handleNavigation("/")}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${pathname === "/"
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-100"
                    }`}
                >
                  <FiHome className="text-base" />
                  <span className="font-medium text-sm">{t("nav_home")}</span>
                </button>

                <button
                  onClick={() => handleNavigation("/products")}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${pathname === "/products"
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-100"
                    }`}
                >
                  <FiPackage className="text-base" />
                  <span className="font-medium text-sm">{t("nav_marketplace")}</span>
                </button>


                <button
                  onClick={() => handleNavigation("/create-listing")}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${pathname === "/create-listing"
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-100"
                    }`}
                >
                  <FiCamera className="text-base" />
                  <span className="font-medium text-sm">{t("nav_sell_now")}</span>
                </button>
              </nav>
            </div>

            {/* Account & Seller Sections - Only for Users */}
            {user && (
              <>

                {/* Account Management */}
                <div className="px-5 pb-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">
                    {t("nav_account")}
                  </h4>
                  <div className="space-y-1.5">
                    {/* Account Links Removed */}
                  </div>
                </div>

                {/* Seller Section */}
                <div className="px-5 pb-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">
                    {t("nav_seller_tools")}
                  </h4>
                  <button onClick={() => handleNavigation("/dashboard")} className="w-full flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all group">
                    <div className="flex items-center gap-3">
                      <FiGrid className="text-green-600 text-base" />
                      <span className="font-medium text-sm text-gray-700">{t("nav_seller_dashboard")}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Logout Button */}
          {user && (
            <div className="p-5 border-t border-gray-100">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 p-3 bg-gray-50 text-gray-600 rounded-xl font-medium hover:bg-red-50 hover:text-red-600 transition-all active:scale-[0.98] text-sm border border-gray-100"
              >
                <FiLogOut className="text-base" />
                <span>{t("nav_logout")}</span>
              </button>
            </div>
          )}
          <p className="text-center text-xs text-gray-500 my-4">
            © {new Date().getFullYear()} zeropercentcommision
          </p>
        </div>
      </div>
    </>
  );
}