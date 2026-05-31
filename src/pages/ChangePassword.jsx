import React from 'react';
import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import ProfileSidebar from '../components/ProfileSidebar';

export default function ChangePassword() {
    const inputClass = "w-full px-4 py-3 bg-white border border-gray-200 rounded-md text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400";
    const labelClass = "block text-sm font-semibold text-gray-700 mb-2";

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow py-8 px-4 md:px-6 max-w-[1400px] mx-auto w-full">
                <h1 className="text-2xl font-bold text-blue-900 mb-8">Change Password</h1>

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    <div className="w-full lg:w-72 flex-shrink-0">
                        <ProfileSidebar />
                    </div>

                    <div className="flex-1 w-full bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-10">
                        <form className="max-w-md space-y-6">
                            <div>
                                <label className={labelClass}>Old Password</label>
                                <input type="password" className={inputClass} placeholder="Enter your current password" />
                            </div>

                            <div>
                                <label className={labelClass}>New Password</label>
                                <input type="password" className={inputClass} placeholder="Enter new password" />
                            </div>

                            <div>
                                <label className={labelClass}>Confirm New Password</label>
                                <input type="password" className={inputClass} placeholder="Confirm new password" />
                            </div>

                            <div className="pt-4">
                                <button type="submit" className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-md">
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
