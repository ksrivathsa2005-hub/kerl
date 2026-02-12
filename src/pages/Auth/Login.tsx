import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/api';
import { Key, User, Lock, ArrowRight, Rocket, ShieldCheck } from 'lucide-react';

const Login: React.FC = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const response = await authService.login(formData);
            const { token, role, username } = response.data;
            localStorage.setItem('token', token);
            localStorage.setItem('role', role);
            localStorage.setItem('username', username);

            // Navigate based on role
            navigate(`/${role.toLowerCase()}`);
        } catch (err: any) {
            setError(err.response?.data || 'Access Denied. Matrix credentials invalid.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-dark-navy px-4 relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-electric/10 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-teal-vibrant/10 rounded-full blur-[120px]"></div>

            <div className="w-full max-w-lg relative z-10">
                <div className="glass-card p-8 md:p-12 rounded-[2rem] border-white/5 shadow-2xl">
                    <div className="text-center mb-12">
                        <Link to="/" className="inline-flex items-center gap-3 mb-10 group">
                            <div className="w-14 h-14 bg-gradient-to-br from-indigo-electric to-teal-vibrant rounded-2xl flex items-center justify-center rotate-12 group-hover:rotate-0 transition-transform duration-500 shadow-[0_0_20px_rgba(79,70,229,0.3)]">
                                <Rocket className="text-white" size={28} />
                            </div>
                            <span className="text-3xl font-black tracking-tighter text-white">NEX<span className="text-teal-vibrant">GEN</span></span>
                        </Link>

                        <div className="flex items-center justify-center gap-2 text-indigo-electric font-bold uppercase tracking-[0.3em] text-[10px] mb-4">
                            <ShieldCheck size={14} /> Core Uplink
                        </div>
                        <h2 className="text-4xl font-black text-white tracking-tight mb-2">Welcome Back</h2>
                        <p className="text-slate-500 font-medium italic">Synchronize your profile with the Matrix</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Identity Vector</label>
                            <div className="relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-electric transition-colors">
                                    <User size={18} />
                                </span>
                                <input
                                    type="text"
                                    required
                                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:border-indigo-electric/50 focus:bg-white/[0.08] transition-all font-medium"
                                    placeholder="Username or System ID"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Access Cipher</label>
                            <div className="relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-electric transition-colors">
                                    <Key size={18} />
                                </span>
                                <input
                                    type="password"
                                    required
                                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:border-indigo-electric/50 focus:bg-white/[0.08] transition-all font-medium"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-bold italic">
                                <span>⚠️</span> {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-indigo-electric text-white rounded-2xl font-black uppercase tracking-[0.2em] text-sm hover:bg-indigo-600 shadow-[0_10px_25px_rgba(79,70,229,0.3)] hover:shadow-indigo-electric/40 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
                        >
                            {loading ? 'Initializing...' : 'Authorize Uplink'}
                            {!loading && <ArrowRight size={20} />}
                        </button>
                    </form>

                    <div className="mt-12 text-center">
                        <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest mb-6 border-b border-white/5 pb-6">
                            New to the Collective?
                        </p>
                        <div className="grid grid-cols-2 gap-4">
                            <Link to="/register-applicant" className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:border-teal-vibrant/30 transition-all group">
                                <span className="block text-[10px] font-black text-slate-500 uppercase tracking-tighter mb-1 group-hover:text-teal-vibrant">As Applicant</span>
                                <span className="text-white text-xs font-bold">Join Core</span>
                            </Link>
                            <Link to="/register-recruiter" className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:border-indigo-electric/30 transition-all group">
                                <span className="block text-[10px] font-black text-slate-500 uppercase tracking-tighter mb-1 group-hover:text-indigo-electric">As Recruiter</span>
                                <span className="text-white text-xs font-bold">Deploy Ops</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
