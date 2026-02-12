import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

const LandingPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="landing-page bg-dark-navy min-h-screen text-white">
            {/* Hero Section */}
            <main className="relative min-h-screen flex items-center pt-24 overflow-hidden">
                <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-electric/10 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-teal-vibrant/10 blur-[100px] rounded-full"></div>

                <div className="max-w-[1440px] mx-auto px-6 w-full grid grid-cols-12 gap-8 items-center">
                    <div className="col-span-12 lg:col-span-7 relative z-10">
                        <div className="inline-block px-4 py-1.5 mb-6 rounded-full border border-indigo-electric/30 bg-indigo-electric/5 text-indigo-electric text-xs font-bold uppercase tracking-[0.2em]">
                            Elevate your career trajectory
                        </div>
                        <h1 className="text-7xl lg:text-[100px] font-black leading-[0.9] mb-8 tracking-tighter">
                            UNLEASH <br />
                            <span className="text-gradient">GENIUS</span> <br />
                            POTENTIAL.
                        </h1>
                        <p className="text-xl text-slate-400 max-w-xl mb-12 leading-relaxed font-light">
                            Beyond job listings. We facilitate the convergence of elite talent and industry-shifting ventures. Your future isn't a destination, it's an evolution.
                        </p>

                        <div className="relative max-w-2xl group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-electric to-teal-vibrant rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                            <div className="relative glass-island p-3 rounded-2xl flex flex-col md:flex-row items-center gap-3">
                                <div className="flex-1 flex items-center gap-3 px-4 w-full border-b md:border-b-0 md:border-r border-white/10 pb-3 md:pb-0">
                                    <span className="material-symbols-outlined text-teal-vibrant">search</span>
                                    <input
                                        className="bg-transparent border-none focus:ring-0 text-white placeholder:text-slate-500 w-full font-medium focus:outline-none"
                                        placeholder="Future Role..."
                                        type="text"
                                    />
                                </div>
                                <div className="flex-1 flex items-center gap-3 px-4 w-full">
                                    <span className="material-symbols-outlined text-indigo-electric">distance</span>
                                    <input
                                        className="bg-transparent border-none focus:ring-0 text-white placeholder:text-slate-500 w-full font-medium focus:outline-none"
                                        placeholder="Anywhere / Remote"
                                        type="text"
                                    />
                                </div>
                                <button
                                    onClick={() => navigate('/jobs')}
                                    className="w-full md:w-auto bg-gradient-to-r from-indigo-electric to-teal-vibrant text-white font-black px-10 py-4 rounded-xl shadow-lg hover:shadow-indigo-electric/40 transition-all flex items-center justify-center gap-2"
                                >
                                    SCAN <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="hidden lg:block lg:col-span-5 relative">
                        <div className="relative w-full aspect-square">
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-72 h-72 bg-gradient-to-tr from-indigo-electric/20 to-teal-vibrant/20 rounded-3xl rotate-[25deg] glass-card animate-pulse"></div>
                                <div className="absolute w-80 h-80 border-2 border-indigo-electric/30 rounded-full scale-110 opacity-50"></div>
                                <div className="absolute w-96 h-96 border border-teal-vibrant/20 rounded-full scale-125 opacity-30"></div>
                            </div>
                            <div className="absolute top-10 right-0 glass-card p-4 rounded-2xl glow-indigo border-indigo-electric/20 flex items-center gap-3 transform -rotate-6">
                                <div className="w-10 h-10 rounded-full bg-indigo-electric/20 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-indigo-electric text-xl">trending_up</span>
                                </div>
                                <div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Salary Peak</div>
                                    <div className="text-sm font-black">$240k+</div>
                                </div>
                            </div>
                            <div className="absolute bottom-20 left-0 glass-card p-4 rounded-2xl glow-teal border-teal-vibrant/20 flex items-center gap-3 transform rotate-12">
                                <div className="w-10 h-10 rounded-full bg-teal-vibrant/20 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-teal-vibrant text-xl">bolt</span>
                                </div>
                                <div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Hiring Speed</div>
                                    <div className="text-sm font-black">48 Hours</div>
                                </div>
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <svg className="w-full h-full opacity-60" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M44.7,-76.4C58.1,-69.2,69.2,-58.1,77.3,-44.7C85.5,-31.2,90.6,-15.6,89.3,-0.7C88,14.1,80.3,28.2,71.1,40.1C61.8,51.9,51.1,61.6,38.8,69.1C26.5,76.6,12.7,81.9,-1.3,84.1C-15.3,86.3,-30.5,85.5,-43.7,78.9C-56.9,72.4,-68,60,-75.7,46.1C-83.3,32.2,-87.5,16.1,-86.6,0.5C-85.7,-15.1,-79.8,-30.2,-71.2,-43.3C-62.5,-56.4,-51.1,-67.5,-37.8,-74.8C-24.5,-82.1,-9.2,-85.6,3.6,-91.8C16.4,-98.1,28.7,-103.1,44.7,-76.4Z" fill="#6366f1" transform="translate(100 100)"></path>
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Featured Positions */}
            <section className="py-32 relative">
                <div className="max-w-[1440px] mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
                        <div className="max-w-2xl">
                            <h2 className="text-5xl font-black mb-6 tracking-tight leading-none uppercase text-white">High-Impact <span className="text-indigo-electric">Positions</span></h2>
                            <div className="h-1.5 w-32 bg-gradient-to-r from-indigo-electric to-teal-vibrant rounded-full"></div>
                        </div>
                        <p className="text-slate-400 font-medium border-l-2 border-slate-800 pl-6 max-w-xs">
                            Exclusively curated opportunities for the next generation of builders and visionaries.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            { title: 'Principal AI Architect', company: 'Global Tech Lab', pkg: '$190k - $250k', tags: ['PyTorch', 'LLM'], icon: 'terminal' },
                            { title: 'Lead System Designer', company: 'Fintech Unicorn', pkg: '$160k - $210k', tags: ['Design Systems', 'Prototyping'], icon: 'layers' },
                            { title: 'Cloud Ops Specialist', company: 'Neo Logistics', pkg: '$145k - $185k', tags: ['AWS', 'Kubernetes'], icon: 'hub' }
                        ].map((job, i) => (
                            <div key={i} className="group relative">
                                <div className="absolute -inset-0.5 bg-gradient-to-br from-indigo-electric/30 to-teal-vibrant/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                                <div className="relative glass-card p-8 rounded-2xl hover:translate-y-[-8px] transition-all duration-500 cursor-pointer overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-electric/5 rounded-full -mr-16 -mt-16 group-hover:bg-indigo-electric/10 transition-colors"></div>
                                    <div className="flex justify-between items-start mb-10">
                                        <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 p-3 backdrop-blur-sm group-hover:border-indigo-electric/50 transition-colors flex items-center justify-center">
                                            <span className="material-symbols-outlined text-white opacity-80">{job.icon}</span>
                                        </div>
                                        <span className="px-4 py-1.5 rounded-full bg-teal-vibrant/10 text-teal-vibrant text-[10px] font-black tracking-widest uppercase border border-teal-vibrant/20">Remote Expert</span>
                                    </div>
                                    <h3 className="text-2xl font-bold mb-2 group-hover:text-teal-vibrant transition-colors text-white">{job.title}</h3>
                                    <p className="text-slate-400 text-sm mb-8 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-sm">corporate_fare</span> {job.company}
                                    </p>
                                    <div className="flex flex-wrap gap-2 mb-10">
                                        {job.tags.map(tag => (
                                            <span key={tag} className="px-3 py-1 bg-white/5 rounded-lg text-xs font-semibold text-slate-300">{tag}</span>
                                        ))}
                                    </div>
                                    <div className="flex items-center justify-between pt-6 border-t border-white/10">
                                        <div>
                                            <span className="text-[10px] text-slate-500 block font-bold uppercase tracking-wider mb-1">Package</span>
                                            <span className="text-xl font-black text-white">{job.pkg}</span>
                                        </div>
                                        <button
                                            onClick={() => navigate('/jobs')}
                                            className="p-3 rounded-xl bg-white/5 text-white hover:bg-indigo-electric hover:text-white transition-all"
                                        >
                                            <span className="material-symbols-outlined">north_east</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Sectors */}
            <section className="py-32 bg-gradient-to-b from-transparent to-dark-navy/80">
                <div className="max-w-[1440px] mx-auto px-6">
                    <div className="text-center mb-24">
                        <h2 className="text-5xl font-black uppercase italic tracking-tighter text-white">Sector <span className="text-teal-vibrant">Breakthroughs</span></h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-px bg-white/10 border border-white/10 overflow-hidden rounded-3xl">
                        {[
                            { name: 'Engineering', icon: 'terminal', color: 'indigo-electric' },
                            { name: 'Design', icon: 'layers', color: 'teal-vibrant' },
                            { name: 'Data Science', icon: 'monitoring', color: 'indigo-electric' },
                            { name: 'Leadership', icon: 'rocket', color: 'teal-vibrant' },
                            { name: 'Operations', icon: 'hub', color: 'indigo-electric' }
                        ].map((sector, i) => (
                            <div key={i} className={`group bg-dark-navy p-12 hover:bg-${sector.color} transition-colors cursor-pointer text-center`}>
                                <span className={`material-symbols-outlined text-4xl mb-6 text-${sector.color} group-hover:text-white`}>{sector.icon}</span>
                                <h4 className="font-bold uppercase tracking-widest text-sm group-hover:text-white">{sector.name}</h4>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-32">
                <div className="max-w-[1440px] mx-auto px-6">
                    <div className="relative glass-card rounded-[3rem] p-12 lg:p-24 overflow-hidden border-indigo-electric/20">
                        <div className="absolute -top-1/2 -right-1/4 w-[800px] h-[800px] bg-indigo-electric/10 rounded-full blur-[120px]"></div>
                        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                            <div>
                                <h2 className="text-6xl font-black mb-8 leading-none tracking-tighter uppercase text-white">Building <br /> The <span className="text-gradient">A-Team</span>?</h2>
                                <p className="text-xl text-slate-400 mb-12 font-light leading-relaxed">
                                    Access a filtered stream of high-caliber talent that standard portals can't reach. Our algorithm values skill over tradition.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-6">
                                    <button
                                        onClick={() => navigate('/register-recruiter')}
                                        className="px-10 py-5 bg-white text-dark-navy font-black rounded-2xl hover:bg-teal-vibrant hover:text-white transition-all transform hover:scale-105 shadow-xl shadow-white/10"
                                    >
                                        DEPLOY LISTING
                                    </button>
                                    <button className="px-10 py-5 border border-white/20 text-white font-black rounded-2xl hover:bg-white/5 transition-all">CONSULTATION</button>
                                </div>
                            </div>
                            <div className="hidden lg:flex justify-center relative">
                                <div className="w-full max-w-sm">
                                    <div className="space-y-6 relative">
                                        <div className="absolute -left-6 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-electric to-transparent rounded-full"></div>
                                        <div className="glass-card p-6 rounded-2xl border-white/20 rotate-1 glow-indigo">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-indigo-electric"></div>
                                                <div>
                                                    <p className="font-black text-sm">Lead DevOps</p>
                                                    <p className="text-xs text-slate-400">Matched in 12m</p>
                                                </div>
                                                <span className="material-symbols-outlined text-teal-vibrant ml-auto">verified</span>
                                            </div>
                                        </div>
                                        <div className="glass-card p-6 rounded-2xl border-white/20 -rotate-2 ml-8 glow-teal">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-teal-vibrant"></div>
                                                <div>
                                                    <p className="font-black text-sm">Senior Architect</p>
                                                    <p className="text-xs text-slate-400">Onboarded 2d ago</p>
                                                </div>
                                                <span className="material-symbols-outlined text-teal-vibrant ml-auto">verified</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 bg-dark-base/50 border-t border-white/5">
                <div className="max-w-[1440px] mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-8 h-8 bg-gradient-to-br from-indigo-electric to-teal-vibrant rounded-lg flex items-center justify-center rotate-12">
                                    <span className="material-symbols-outlined text-white text-lg">rocket_launch</span>
                                </div>
                                <span className="text-2xl font-black tracking-tighter uppercase text-white">NEXGEN</span>
                            </div>
                            <p className="text-slate-500 max-w-sm font-medium leading-relaxed">
                                Pioneering the next era of professional evolution through high-fidelity matching and boundary-pushing tech.
                            </p>
                        </div>
                        <div>
                            <h5 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-8">Resources</h5>
                            <ul className="space-y-4 text-slate-400 text-sm font-bold">
                                <li><a className="hover:text-indigo-electric transition-colors" href="#">Manifesto</a></li>
                                <li><a className="hover:text-indigo-electric transition-colors" href="#">Growth Engine</a></li>
                                <li><a className="hover:text-indigo-electric transition-colors" href="#">API Access</a></li>
                                <li><a className="hover:text-indigo-electric transition-colors" href="#">Legal Framework</a></li>
                            </ul>
                        </div>
                        <div>
                            <h5 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-8">Ecosystem</h5>
                            <ul className="space-y-4 text-slate-400 text-sm font-bold">
                                <li><a className="hover:text-teal-vibrant transition-colors" href="#">Venture Capital</a></li>
                                <li><a className="hover:text-teal-vibrant transition-colors" href="#">Talent Labs</a></li>
                                <li><a className="hover:text-teal-vibrant transition-colors" href="#">Career Mentors</a></li>
                                <li><a className="hover:text-teal-vibrant transition-colors" href="#">Success Logic</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 gap-6">
                        <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.1em]">© 2024 NEXGEN CAREERS. DECENTRALIZED PROTOCOL.</p>
                        <div className="flex gap-8">
                            <a className="text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest" href="#">Twitter</a>
                            <a className="text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest" href="#">Discord</a>
                            <a className="text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest" href="#">LinkedIn</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
