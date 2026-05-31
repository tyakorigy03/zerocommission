import React from 'react';
import { FiFacebook, FiTwitter, FiInstagram, FiLinkedin, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="bg-gray-900 text-white pt-16 pb-8">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand Column */}
                    <div>
                        <Link to="/" className="flex items-center gap-2 mb-6 text-white text-2xl font-black uppercase tracking-tighter cursor-pointer">
                            <span>zeropercent</span><span className="text-blue-500">commision</span>
                        </Link>
                        <p className="text-gray-400 leading-relaxed mb-6">
                            {t("footer_tagline")}
                        </p>
                        <div className="flex gap-4">
                            {[FiFacebook, FiTwitter, FiInstagram, FiLinkedin].map((Icon, i) => (
                                <a key={i} href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 transition-colors">
                                    <Icon className="text-lg" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-lg font-bold mb-6">{t("footer_quick_links")}</h3>
                        <ul className="space-y-4">
                            <li><Link to="/" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_home")}</Link></li>
                            <li><Link to="/products" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_browse")}</Link></li>
                            <li><Link to="/create-listing" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_sell")}</Link></li>
                            <li><Link to="/signup?type=agent" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_agent")}</Link></li>
                            <li><Link to="/help-center" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_about")}</Link></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="text-lg font-bold mb-6">{t("footer_support")}</h3>
                        <ul className="space-y-4">
                            <li><Link to="/help-center" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_help")}</Link></li>
                            <li><Link to="/terms" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_terms")}</Link></li>
                            <li><Link to="/privacy" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_privacy")}</Link></li>
                            <li><Link to="/safety-tips" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_safety")}</Link></li>
                            <li><Link to="/report-issue" className="text-gray-400 hover:text-blue-500 transition-colors">{t("footer_link_report")}</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-lg font-bold mb-6">{t("footer_contact")}</h3>
                        <ul className="space-y-6">
                            <li className="flex items-start gap-4">
                                <FiMapPin className="text-blue-500 text-xl mt-1" />
                                <span className="text-gray-400">Nyagatare, Rwanda</span>
                            </li>
                            <li className="flex items-center gap-4">
                                <FiPhone className="text-blue-500 text-xl" />
                                <span className="text-gray-400">0784898239</span>
                            </li>
                            <li className="flex items-center gap-4">
                                <FiMail className="text-blue-500 text-xl" />
                                <span className="text-gray-400">zpcommision@gmail.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-500 text-sm">
                        © {new Date().getFullYear()} zeropercentcommision. {t("footer_copyright")}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <a
                            href="https://tyakorigy.pages.dev"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-blue-500 transition-all underline decoration-dotted"
                        >
                            this website was created by yakin nsanzumuhire
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
