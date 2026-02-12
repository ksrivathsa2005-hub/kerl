import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, applicantService } from '../../services/api';
import {
    User,
    Mail,
    Phone,
    Linkedin,
    GraduationCap,
    Briefcase,
    Upload,
    X,
    Plus,
    Building2,
    Calendar,
    DollarSign,
    FileText
} from 'lucide-react';

const ApplicantRegister: React.FC = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        contactNumber: '',
        linkedInURL: '',
        college: '',
        degree: '',
        fieldOfStudy: '',
        yearOfPassing: '',
        currentJobTitle: '',
        currentCompany: '',
        yearsOfExperience: '',
        username: '',
        password: '',
        confirmPassword: ''
    });
    const [skills, setSkills] = useState<string[]>([]);
    const [skillInput, setSkillInput] = useState('');
    const [resume, setResume] = useState<File | null>(null);
    const [errors, setErrors] = useState<any>({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const handleAddSkill = () => {
        if (skillInput.trim() && !skills.includes(skillInput.trim())) {
            setSkills([...skills, skillInput.trim()]);
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skill: string) => {
        setSkills(skills.filter(s => s !== skill));
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddSkill();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB');
                return;
            }
            setResume(file);
        }
    };

    const validate = () => {
        const newErrors: any = {};
        if (!formData.fullName) newErrors.fullName = 'Full name is required';
        if (!formData.email) newErrors.email = 'Email is required';
        if (!formData.username) newErrors.username = 'Username is required';
        if (!formData.password) newErrors.password = 'Password is required';
        if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        try {
            const response = await authService.registerApplicant({
                fullName: formData.fullName,
                email: formData.email,
                contactNumber: formData.contactNumber,
                linkedInURL: formData.linkedInURL,
                college: formData.college,
                degree: formData.degree,
                yearOfPassing: formData.yearOfPassing ? parseInt(formData.yearOfPassing) : null,
                currentJobTitle: formData.currentJobTitle,
                currentCompany: formData.currentCompany,
                yearsOfExperience: formData.yearsOfExperience ? parseFloat(formData.yearsOfExperience) : null,
                skills: skills.join(', '),
                username: formData.username,
                password: formData.password
            });

            // Auto-login successful, now upload resume if exists
            if (response.data && response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('role', response.data.role);
                localStorage.setItem('username', response.data.username);

                if (resume) {
                    try {
                        await applicantService.uploadResume(resume);
                    } catch (uploadErr) {
                        console.error('Resume upload failed', uploadErr);
                        alert('Registration successful, but resume upload failed. You can upload it from your profile.');
                    }
                }

                alert('Registration successful!');
                navigate('/applicant/dashboard');
            } else {
                alert('Registration successful! Please log in.');
                navigate('/login');
            }
        } catch (err: any) {
            alert(err.response?.data || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-navy">
            {/* Navigation Header */}
            <nav className="sticky top-0 z-50 bg-slate-900/50 border-b border-white/5 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-2">
                            <div className="bg-indigo-electric p-2 rounded-xl">
                                <Briefcase size={20} className="text-white" />
                            </div>
                            <span className="text-xl font-black tracking-tight text-white">JobPortal</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={() => navigate('/login')} className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
                                Sign In
                            </button>
                            <button onClick={() => navigate('/register-recruiter')} className="bg-indigo-electric text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-indigo-600 transition-all uppercase tracking-wider">
                                Post a Job
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6">
                {/* Page Header */}
                <div className="mb-10">
                    <h1 className="text-3xl font-black text-white uppercase tracking-wider">Complete your profile</h1>
                    <p className="text-slate-400 mt-2 font-medium">Help us find the best opportunities for you by providing your professional background.</p>
                </div>

                {/* Progress Indicator */}
                <div className="mb-10">
                    <div className="flex items-center justify-between relative">
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -z-10 transform -translate-y-1/2"></div>
                        {[1, 2, 3, 4].map((step) => (
                            <div key={step} className="flex flex-col items-center gap-2 bg-dark-navy px-4">
                                <div className="w-10 h-10 rounded-full bg-indigo-electric text-white flex items-center justify-center font-black shadow-lg shadow-indigo-electric/30">
                                    {step}
                                </div>
                                <span className="text-xs font-black text-indigo-electric uppercase tracking-wider">
                                    {step === 1 && 'Personal'}
                                    {step === 2 && 'Education'}
                                    {step === 3 && 'Professional'}
                                    {step === 4 && 'Resume'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Section 1: Personal Information */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <div className="flex items-center gap-3 mb-6">
                            <User size={24} className="text-indigo-electric" />
                            <h2 className="text-xl font-black text-white uppercase tracking-wider">Personal Information</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Full Name</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="fullName"
                                    placeholder="John Doe"
                                    type="text"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                />
                                {errors.fullName && <p className="text-xs text-red-400 font-medium">{errors.fullName}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Email Address</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="email"
                                    placeholder="john@example.com"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                                {errors.email && <p className="text-xs text-red-400 font-medium">{errors.email}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Phone Number</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="contactNumber"
                                    placeholder="+1 (555) 000-0000"
                                    type="tel"
                                    value={formData.contactNumber}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">LinkedIn Profile (Optional)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">linkedin.com/in/</span>
                                    <input
                                        className="w-full pl-[110px] pr-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                        name="linkedInURL"
                                        type="text"
                                        value={formData.linkedInURL}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Username</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="username"
                                    placeholder="johndoe123"
                                    type="text"
                                    value={formData.username}
                                    onChange={handleChange}
                                />
                                {errors.username && <p className="text-xs text-red-400 font-medium">{errors.username}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Password</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="password"
                                    placeholder="••••••••"
                                    type="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                                {errors.password && <p className="text-xs text-red-400 font-medium">{errors.password}</p>}
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Confirm Password</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="confirmPassword"
                                    placeholder="••••••••"
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                />
                                {errors.confirmPassword && <p className="text-xs text-red-400 font-medium">{errors.confirmPassword}</p>}
                            </div>
                        </div>
                    </section>

                    {/* Section 2: Educational Details */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <div className="flex items-center gap-3 mb-6">
                            <GraduationCap size={24} className="text-indigo-electric" />
                            <h2 className="text-xl font-black text-white uppercase tracking-wider">Educational Details</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1.5 md:col-span-2">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">University / Institution</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="college"
                                    placeholder="Stanford University"
                                    type="text"
                                    value={formData.college}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Degree</label>
                                <select
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium appearance-none"
                                    name="degree"
                                    value={formData.degree}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Degree</option>
                                    <option value="Bachelor's Degree">Bachelor's Degree</option>
                                    <option value="Master's Degree">Master's Degree</option>
                                    <option value="PhD">PhD</option>
                                    <option value="Associate Degree">Associate Degree</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Graduation Year</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="yearOfPassing"
                                    placeholder="2022"
                                    type="number"
                                    value={formData.yearOfPassing}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Section 3: Professional Details */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <div className="flex items-center gap-3 mb-6">
                            <Briefcase size={24} className="text-indigo-electric" />
                            <h2 className="text-xl font-black text-white uppercase tracking-wider">Professional Details</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Current Job Title</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="currentJobTitle"
                                    placeholder="Senior Product Designer"
                                    type="text"
                                    value={formData.currentJobTitle}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Current Company</label>
                                <input
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                    name="currentCompany"
                                    placeholder="TechCorp Inc."
                                    type="text"
                                    value={formData.currentCompany}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Years of Experience</label>
                                <select
                                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                    name="yearsOfExperience"
                                    value={formData.yearsOfExperience}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Experience</option>
                                    <option value="1">Entry Level (0-2 years)</option>
                                    <option value="4">Mid Level (3-5 years)</option>
                                    <option value="8">Senior Level (6-10 years)</option>
                                    <option value="12">Expert (10+ years)</option>
                                </select>
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Top Skills</label>
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {skills.map((skill) => (
                                        <span key={skill} className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-electric/20 text-indigo-electric rounded-full text-sm font-bold border border-indigo-electric/30">
                                            {skill}
                                            <button onClick={() => handleRemoveSkill(skill)} type="button" className="hover:text-white transition-colors">
                                                <X size={14} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white placeholder-slate-500 font-medium"
                                        placeholder="Add a skill and press Enter"
                                        type="text"
                                        value={skillInput}
                                        onChange={(e) => setSkillInput(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                    />
                                    <button
                                        onClick={handleAddSkill}
                                        type="button"
                                        className="px-4 py-2.5 bg-indigo-electric text-white rounded-xl font-bold hover:bg-indigo-600 transition-all"
                                    >
                                        <Plus size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 4: Resume Upload */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <div className="flex items-center gap-3 mb-2">
                            <Upload size={24} className="text-indigo-electric" />
                            <h2 className="text-xl font-black text-white uppercase tracking-wider">Resume Upload</h2>
                        </div>
                        <p className="text-sm text-slate-400 mb-6 font-medium">Provide your most recent resume. PDF is preferred for better parsing.</p>
                        <div className="border-2 border-dashed border-white/10 rounded-2xl p-10 text-center hover:border-indigo-electric/50 transition-all group cursor-pointer">
                            <div className="w-16 h-16 bg-indigo-electric/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                                <Upload size={32} className="text-indigo-electric" />
                            </div>
                            <h3 className="text-lg font-black mb-1 text-white">
                                {resume ? resume.name : 'Drag and drop your resume'}
                            </h3>
                            <p className="text-slate-400 text-sm mb-6 font-medium">Maximum file size: 5MB (PDF, DOCX, TXT)</p>
                            <label className="inline-block bg-indigo-electric text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-600 transition-colors cursor-pointer uppercase tracking-wider">
                                Browse Files
                                <input className="hidden" type="file" accept=".pdf,.docx,.txt" onChange={handleFileChange} />
                            </label>
                        </div>
                    </section>

                    {/* Action Buttons */}
                    <div className="flex flex-col md:flex-row items-center justify-end gap-4 pt-4 pb-20">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full md:w-auto px-10 py-3 bg-teal-vibrant text-dark-navy font-black rounded-xl shadow-lg shadow-teal-vibrant/30 hover:bg-teal-400 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 uppercase tracking-wider"
                        >
                            {loading ? 'Submitting...' : 'Submit Application'}
                            <FileText size={18} />
                        </button>
                    </div>
                </form>
            </main>

            {/* Footer */}
            <footer className="bg-slate-900/50 border-t border-white/5 py-12 mt-12 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div className="col-span-2">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="bg-indigo-electric p-2 rounded-xl">
                                    <Briefcase size={20} className="text-white" />
                                </div>
                                <span className="text-xl font-black tracking-tight text-white">JobPortal</span>
                            </div>
                            <p className="text-slate-400 max-w-xs font-medium">Connecting world-class talent with the industry's leading companies.</p>
                        </div>
                    </div>
                    <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400 font-medium">
                        <p>© 2024 JobPortal Inc. All rights reserved.</p>
                        <div className="flex gap-6">
                            <a className="hover:text-indigo-electric transition-colors" href="#">Privacy Policy</a>
                            <a className="hover:text-indigo-electric transition-colors" href="#">Terms of Service</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default ApplicantRegister;
