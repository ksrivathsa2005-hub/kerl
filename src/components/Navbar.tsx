import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Menu, X, Bell, Search, Rocket, Zap, Layout, User as UserIcon, Moon, Sun, Brain } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const username = localStorage.getItem('username');

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <nav className="sticky top-0 w-full z-[100] bg-slate-950 dark:bg-slate-950 border-b border-slate-800 dark:border-slate-800 shadow-lg">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-center px-2 py-3">
                    {/* Logo */}
                    <div className="flex items-center gap-10">
                        <Link to="/" className="flex items-center gap-3 group">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-electric to-teal-vibrant rounded-xl flex items-center justify-center rotate-12 group-hover:rotate-0 transition-all duration-500 shadow-[0_0_15px_rgba(79,70,229,0.4)]">
                                <Rocket className="text-white" size={20} />
                            </div>
                            <span className="text-2xl font-black tracking-tighter text-white">
                                NEX<span className="text-teal-vibrant group-hover:text-indigo-electric transition-colors">GEN</span>
                            </span>
                        </Link>

                        {/* Desktop Links */}
                        <div className="hidden lg:flex items-center gap-8">
                            {token && (
                                <Link
                                    to="/jobs"
                                    className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-all hover:text-white ${isActive('/jobs') ? 'text-indigo-electric' : 'text-slate-400'}`}
                                >
                                    Matrix Search
                                </Link>
                            )}
                            {token && (
                                <Link
                                    to={`/${role?.toLowerCase()}`}
                                    className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-all hover:text-white ${location.pathname.startsWith(`/${role?.toLowerCase()}`) ? 'text-teal-vibrant' : 'text-slate-400'}`}
                                >
                                    Control Center
                                </Link>
                            )}
                            {token && role === 'Applicant' && (
                                <Link
                                    to="/applicant/mock"
                                    className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-all hover:text-white ${location.pathname.startsWith('/applicant/mock') ? 'text-purple-400' : 'text-slate-400'}`}
                                >
                                    Mock Arena
                                </Link>
                            )}
                           
                        </div>
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-4">
                        {token ? (
                            <div className="flex items-center gap-3 md:gap-6">
                                {/* Notifications - Desktop */}
                                <button className="hidden sm:flex relative p-2 text-slate-400 hover:text-white transition-colors">
                                    <Bell size={18} />
                                    <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                                </button>

                                {/* Theme Toggle */}
                                <button
                                    onClick={toggleTheme}
                                    className="p-2 text-slate-400 hover:text-yellow-400 transition-colors"
                                    aria-label="Toggle theme"
                                >
                                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                                </button>

                                {/* Profile Link - Desktop */}
                                <Link to={`/${role?.toLowerCase()}/profile`} className="hidden md:flex items-center gap-3 px-3 py-1.5 bg-white/5 rounded-xl border border-white/5 group hover:border-indigo-electric/30 transition-all cursor-pointer hover:bg-white/10">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-electric/20 flex items-center justify-center text-indigo-electric font-bold text-xs uppercase group-hover:bg-indigo-electric group-hover:text-white transition-all">
                                        {username?.charAt(0) || <UserIcon size={14} />}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-white uppercase tracking-wider leading-none group-hover:text-indigo-electric transition-colors">{username}</span>
                                        <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter mt-0.5">{role}</span>
                                    </div>
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 px-4 py-2 text-[10px] font-bold text-white uppercase tracking-widest bg-red-500/10 border border-red-500/20 rounded-xl hover:bg-red-500 hover:text-white transition-all active:scale-95"
                                >
                                    <LogOut size={14} />
                                    <span className="hidden sm:inline">Terminate Session</span>
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 sm:gap-4">
                                {/* Theme Toggle - not logged in */}
                                <button
                                    onClick={toggleTheme}
                                    className="p-2 text-slate-400 hover:text-yellow-400 transition-colors"
                                    aria-label="Toggle theme"
                                >
                                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                                </button>
                                <Link to="/login" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-all px-4">Initialize</Link>
                                <Link
                                    to="/register-applicant"
                                    className="px-6 py-2.5 bg-white text-dark-navy text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-teal-vibrant hover:text-white transition-all shadow-[0_4px_15px_rgba(255,255,255,0.1)] active:scale-95"
                                >
                                    Join Core
                                </Link>
                            </div>
                        )}

                        {/* Mobile Toggle */}
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="lg:hidden w-10 h-10 flex items-center justify-center bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all ml-2"
                        >
                            {isOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Sidebar */}
            <div className={`lg:hidden fixed inset-0 z-[90] pointer-events-none transition-all duration-500 ${isOpen ? 'bg-dark-navy/60 backdrop-blur-sm opacity-100' : 'opacity-0'}`}>
                <div className={`absolute top-20 right-4 w-72 bg-slate-900 p-6 rounded-2xl border border-slate-700 shadow-2xl pointer-events-auto transform transition-all duration-500 ${isOpen ? 'translate-x-0' : 'translate-x-[120%]'}`}>
                    <div className="flex flex-col gap-6">
                        {token && (
                            <Link to="/jobs" className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-slate-300 hover:text-white group" onClick={() => setIsOpen(false)}>
                                <div className="w-8 h-8 rounded-lg bg-indigo-electric/10 flex items-center justify-center text-indigo-electric group-hover:bg-indigo-electric group-hover:text-white transition-all">
                                    <Search size={16} />
                                </div>
                                Matrix Search
                            </Link>
                        )}
                        {token && (
                            <Link to={`/${role?.toLowerCase()}`} className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-slate-300 hover:text-white group" onClick={() => setIsOpen(false)}>
                                <div className="w-8 h-8 rounded-lg bg-teal-vibrant/10 flex items-center justify-center text-teal-vibrant group-hover:bg-teal-vibrant group-hover:text-white transition-all">
                                    <Layout size={16} />
                                </div>
                                Control Center
                            </Link>
                        )}
                        {token && (
                            <Link to={`/${role?.toLowerCase()}/profile`} className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-slate-300 hover:text-white group" onClick={() => setIsOpen(false)}>
                                <div className="w-8 h-8 rounded-lg bg-indigo-electric/10 flex items-center justify-center text-indigo-electric group-hover:bg-indigo-electric group-hover:text-white transition-all">
                                    <UserIcon size={16} />
                                </div>
                                My Profile
                            </Link>
                        )}
                        {token && role === 'Applicant' && (
                            <Link to="/applicant/mock" className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-slate-300 hover:text-white group" onClick={() => setIsOpen(false)}>
                                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all">
                                    <Brain size={16} />
                                </div>
                                Mock Arena
                            </Link>
                        )}
                        <hr className="border-white/5" />
                        {!token ? (
                            <div className="flex flex-col gap-3">
                                <Link to="/login" className="w-full py-3 text-center text-sm font-bold uppercase tracking-widest text-white bg-white/5 rounded-xl border border-white/10" onClick={() => setIsOpen(false)}>
                                    Login
                                </Link>
                                <Link to="/register-applicant" className="w-full py-3 text-center text-sm font-bold uppercase tracking-widest text-dark-navy bg-white rounded-xl" onClick={() => setIsOpen(false)}>
                                    Join Core
                                </Link>
                            </div>
                        ) : (
                            <button onClick={handleLogout} className="w-full py-3 text-sm font-bold uppercase tracking-widest text-red-500 bg-red-500/10 rounded-xl border border-red-500/20 text-center">
                                Terminate Session
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
