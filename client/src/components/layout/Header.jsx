
import { Bell, Search } from "lucide-react";

export default function Header() {
    return (
        <header className="flex min-h-20 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 pl-16 sm:px-6 sm:pl-20 md:px-8 md:pl-8">

            {/* Workspace Information */}
            <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
                    Workspace
                </h2>

                <p className="truncate text-xs text-slate-500 sm:text-sm">
                    Manage your storage and files
                </p>
            </div>

            {/* Search and Notifications */}
            <div className="flex shrink-0 items-center gap-3 sm:gap-5">

                {/* Search */}
                <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 sm:flex">
                    <Search size={17} className="shrink-0 text-slate-400" />

                    <input
                        type="text"
                        placeholder="Search..."
                        className="w-24 text-sm outline-none sm:w-32 lg:w-40"
                    />
                </div>

                {/* Disabled Notifications */}
                <button
                    type="button"
                    aria-label="Notifications"
                    title="Notifications are not available yet"
                    disabled
                    className="relative cursor-not-allowed text-slate-400"
                >
                    <Bell size={21} />
                </button>

            </div>

        </header>
    );
}
