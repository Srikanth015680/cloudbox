
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

export default function DashboardLayout() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Mobile Menu Button */}
            <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="fixed left-4 top-4 z-50 rounded-lg border border-slate-200 bg-white p-2 text-slate-700 shadow-sm md:hidden"
            >
                {mobileMenuOpen ? (
                    <X size={22} />
                ) : (
                    <Menu size={22} />
                )}
            </button>

            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <div
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 z-40 bg-black/40 md:hidden"
                />
            )}

            {/* Sidebar */}
            <div
                className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 md:translate-x-0 ${
                    mobileMenuOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                }`}
            >
                <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
            </div>

            {/* Main Content */}
            <div className="min-h-screen md:ml-64">

                <Header />

                <main className="p-4 pt-20 sm:p-6 md:p-8 md:pt-8">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}
