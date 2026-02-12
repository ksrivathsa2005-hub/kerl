import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/api';
import {
    Building2,
    Mail,
    Phone,
    FileText,
    CreditCard,
    Globe,
    MapPin,
    Shield,
    Lock,
    CheckCircle,
    ArrowRight,
    ArrowLeft,
    Zap,
    Users
} from 'lucide-react';

const RecruiterRegister: React.FC = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        // Step 1: Company Information
        companyName: '',
        companyType: '',
        contactNumber: '',
        username: '',
        password: '',
        confirmPassword: '',
        // Step 2: Business Verification
        officialEmail: '',
        businessRegistrationNumber: '',
        panNumber: '',
        websiteURL: '',
        // Step 3: Address
        registeredAddress: '',
        country: '',
        state: '',
        city: ''
    });
    const [errors, setErrors] = useState<any>({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const validateStep = (step: number) => {
        const newErrors: any = {};

        if (step === 1) {
            if (!formData.companyName) newErrors.companyName = 'Company name is required';
            if (!formData.companyType) newErrors.companyType = 'Company type is required';
            if (!formData.contactNumber) newErrors.contactNumber = 'Contact number is required';
            if (!formData.username) newErrors.username = 'Username is required';
            if (!formData.password) newErrors.password = 'Password is required';
            if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        } else if (step === 2) {
            if (!formData.officialEmail) newErrors.officialEmail = 'Official email is required';
            if (!formData.businessRegistrationNumber) newErrors.businessRegistrationNumber = 'BRN is required';
            if (!formData.panNumber) newErrors.panNumber = 'PAN is required';
        } else if (step === 3) {
            if (!formData.registeredAddress) newErrors.registeredAddress = 'Address is required';
            if (!formData.country) newErrors.country = 'Country is required';
            if (!formData.state) newErrors.state = 'State is required';
            if (!formData.city) newErrors.city = 'City is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        setCurrentStep(currentStep - 1);
    };

    const handleSubmit = async () => {
        if (!validateStep(3)) return;

        setLoading(true);
        try {
            await authService.registerRecruiter({
                companyName: formData.companyName,
                companyType: formData.companyType,
                contactNumber: formData.contactNumber,
                officialEmail: formData.officialEmail,
                businessRegistrationNumber: formData.businessRegistrationNumber,
                panNumber: formData.panNumber,
                websiteURL: formData.websiteURL,
                registeredAddress: formData.registeredAddress,
                country: formData.country,
                state: formData.state,
                city: formData.city,
                username: formData.username,
                password: formData.password
            });
            alert('Registration successful! Please wait for admin approval.');
            navigate('/login');
        } catch (err: any) {
            alert(err.response?.data || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const getStepIcon = (step: number) => {
        if (step === 1) return <Building2 size={18} />;
        if (step === 2) return <Shield size={18} />;
        return <MapPin size={18} />;
    };

    const getStepLabel = (step: number) => {
        if (step === 1) return 'Company';
        if (step === 2) return 'Verification';
        return 'Address';
    };

    return (
        <div className="min-h-screen bg-dark-navy flex flex-col">
            {/* Header */}
            <nav className="w-full bg-slate-900/50 border-b border-white/5 py-4 px-8 flex justify-between items-center sticky top-0 z-50 backdrop-blur-xl">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-indigo-electric rounded-xl flex items-center justify-center">
                        <Building2 size={20} className="text-white" />
                    </div>
                    <span className="text-xl font-black text-white tracking-tight">
                        HireSync<span className="text-indigo-electric">.</span>
                    </span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-400 font-medium">Already have a recruiter account?</span>
                    <button onClick={() => navigate('/login')} className="text-sm font-bold text-indigo-electric hover:underline uppercase tracking-wider">
                        Log in
                    </button>
                </div>
            </nav>

            <main className="flex-grow flex flex-col items-center justify-center p-6 md:p-12">
                {/* Progress Stepper */}
                <div className="w-full max-w-3xl mb-10">
                    <div className="flex items-center justify-between relative">
                        {/* Progress Line Background */}
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -translate-y-1/2 z-0"></div>
                        {/* Active Progress Line */}
                        <div
                            className="absolute top-1/2 left-0 h-0.5 bg-indigo-electric -translate-y-1/2 z-0 transition-all duration-500"
                            style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
                        ></div>
                        {/* Steps */}
                        {[1, 2, 3].map((step) => (
                            <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${currentStep >= step
                                        ? 'bg-indigo-electric text-white border-4 border-dark-navy shadow-lg shadow-indigo-electric/30'
                                        : 'bg-slate-800 border-2 border-white/10 text-slate-400'
                                    }`}>
                                    {getStepIcon(step)}
                                </div>
                                <span className={`text-xs font-black uppercase tracking-[0.2em] ${currentStep >= step ? 'text-indigo-electric' : 'text-slate-500'
                                    }`}>
                                    {getStepLabel(step)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form Card */}
                <div className="w-full max-w-3xl glass-card rounded-2xl border-white/5 overflow-hidden">
                    <div className="flex flex-col md:flex-row">
                        {/* Left Sidebar */}
                        <div className="w-full md:w-64 bg-indigo-electric/5 p-8 border-r border-white/5 hidden md:block">
                            <h2 className="text-lg font-black text-white mb-6 uppercase tracking-wider">Why Join Us?</h2>
                            <ul className="space-y-6">
                                <li className="flex gap-3">
                                    <CheckCircle size={20} className="text-teal-vibrant flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-bold text-white leading-tight">Verified Pool</p>
                                        <p className="text-xs text-slate-400 mt-1 font-medium">Access 2M+ pre-screened professionals.</p>
                                    </div>
                                </li>
                                <li className="flex gap-3">
                                    <Zap size={20} className="text-indigo-electric flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-bold text-white leading-tight">Fast Hiring</p>
                                        <p className="text-xs text-slate-400 mt-1 font-medium">AI-powered matching for immediate results.</p>
                                    </div>
                                </li>
                                <li className="flex gap-3">
                                    <Lock size={20} className="text-amber-400 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-bold text-white leading-tight">Data Secure</p>
                                        <p className="text-xs text-slate-400 mt-1 font-medium">Enterprise-grade security and encryption.</p>
                                    </div>
                                </li>
                            </ul>
                        </div>

                        {/* Form Section */}
                        <div className="flex-1 p-8 md:p-10">
                            <div className="mb-8">
                                <h1 className="text-2xl font-black text-white uppercase tracking-wider">
                                    {currentStep === 1 && 'Company Information'}
                                    {currentStep === 2 && 'Business Verification'}
                                    {currentStep === 3 && 'Address Details'}
                                </h1>
                                <p className="text-slate-400 text-sm mt-1 font-medium">
                                    Step {currentStep} of 3: {currentStep === 1 && 'Tell us about your company'}
                                    {currentStep === 2 && 'We need these details to verify your organization'}
                                    {currentStep === 3 && 'Where is your company located?'}
                                </p>
                            </div>

                            <form className="space-y-6">
                                {/* Step 1: Company Information */}
                                {currentStep === 1 && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Company Name</label>
                                            <div className="relative">
                                                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                    name="companyName"
                                                    placeholder="TechCorp Inc."
                                                    type="text"
                                                    value={formData.companyName}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            {errors.companyName && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.companyName}</p>}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Company Type</label>
                                                <select
                                                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white font-medium"
                                                    name="companyType"
                                                    value={formData.companyType}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">Select Type</option>
                                                    <option value="Startup">Startup</option>
                                                    <option value="SME">SME</option>
                                                    <option value="Enterprise">Enterprise</option>
                                                    <option value="Agency">Agency</option>
                                                </select>
                                                {errors.companyType && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.companyType}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Contact Number</label>
                                                <div className="relative">
                                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                    <input
                                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                        name="contactNumber"
                                                        placeholder="+1 (555) 000-0000"
                                                        type="tel"
                                                        value={formData.contactNumber}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                {errors.contactNumber && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.contactNumber}</p>}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Username</label>
                                            <div className="relative">
                                                <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                    name="username"
                                                    placeholder="recruiter123"
                                                    type="text"
                                                    value={formData.username}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            {errors.username && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.username}</p>}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Password</label>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                    <input
                                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                        name="password"
                                                        placeholder="••••••••"
                                                        type="password"
                                                        value={formData.password}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                {errors.password && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.password}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Confirm Password</label>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                    <input
                                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                        name="confirmPassword"
                                                        placeholder="••••••••"
                                                        type="password"
                                                        value={formData.confirmPassword}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.confirmPassword}</p>}
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* Step 2: Business Verification */}
                                {currentStep === 2 && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Official Business Email</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                    name="officialEmail"
                                                    placeholder="hr@company.com"
                                                    type="email"
                                                    value={formData.officialEmail}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <p className="mt-1.5 text-[11px] text-slate-400 font-medium">Please use your company domain email for faster verification.</p>
                                            {errors.officialEmail && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.officialEmail}</p>}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Registration Number (BRN)</label>
                                                <div className="relative">
                                                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                    <input
                                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                        name="businessRegistrationNumber"
                                                        placeholder="BRN-99887766"
                                                        type="text"
                                                        value={formData.businessRegistrationNumber}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                {errors.businessRegistrationNumber && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.businessRegistrationNumber}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Tax ID / PAN</label>
                                                <div className="relative">
                                                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                    <input
                                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                        name="panNumber"
                                                        placeholder="ABCDE1234F"
                                                        type="text"
                                                        value={formData.panNumber}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                {errors.panNumber && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.panNumber}</p>}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Company Website (Optional)</label>
                                            <div className="relative">
                                                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                    name="websiteURL"
                                                    placeholder="https://www.company.com"
                                                    type="url"
                                                    value={formData.websiteURL}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 p-4 bg-indigo-electric/5 rounded-xl border border-indigo-electric/20">
                                            <Shield size={20} className="text-indigo-electric flex-shrink-0" />
                                            <p className="text-xs text-slate-300 leading-relaxed font-medium">
                                                Providing accurate verification details helps increase your company trust score, leading to 3x higher applicant response rates.
                                            </p>
                                        </div>
                                    </>
                                )}

                                {/* Step 3: Address Details */}
                                {currentStep === 3 && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Registered Address</label>
                                            <div className="relative">
                                                <MapPin className="absolute left-3 top-3 text-slate-400" size={18} />
                                                <input
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                    name="registeredAddress"
                                                    placeholder="123 Business Street, Suite 100"
                                                    type="text"
                                                    value={formData.registeredAddress}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            {errors.registeredAddress && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.registeredAddress}</p>}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Country</label>
                                                <select
                                                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white font-medium"
                                                    name="country"
                                                    value={formData.country}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">Select</option>
                                                    <option value="USA">USA</option>
                                                    <option value="UK">UK</option>
                                                    <option value="India">India</option>
                                                    <option value="Canada">Canada</option>
                                                </select>
                                                {errors.country && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.country}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">State</label>
                                                <input
                                                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                    name="state"
                                                    placeholder="California"
                                                    type="text"
                                                    value={formData.state}
                                                    onChange={handleChange}
                                                />
                                                {errors.state && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.state}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">City</label>
                                                <input
                                                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric outline-none transition-all text-white placeholder-slate-500 font-medium"
                                                    name="city"
                                                    placeholder="San Francisco"
                                                    type="text"
                                                    value={formData.city}
                                                    onChange={handleChange}
                                                />
                                                {errors.city && <p className="mt-1.5 text-xs text-red-400 font-medium">{errors.city}</p>}
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* Action Buttons */}
                                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                    {currentStep > 1 ? (
                                        <button
                                            onClick={handleBack}
                                            className="flex items-center gap-2 px-6 py-3 text-sm font-bold text-slate-400 hover:text-white transition-colors uppercase tracking-wider"
                                            type="button"
                                        >
                                            <ArrowLeft size={16} />
                                            Back
                                        </button>
                                    ) : <div></div>}

                                    {currentStep < 3 ? (
                                        <button
                                            onClick={handleNext}
                                            className="flex items-center gap-2 px-8 py-3 bg-indigo-electric text-white rounded-xl font-black hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/30 uppercase tracking-wider"
                                            type="button"
                                        >
                                            Next Step
                                            <ArrowRight size={16} />
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleSubmit}
                                            disabled={loading}
                                            className="flex items-center gap-2 px-8 py-3 bg-teal-vibrant text-dark-navy rounded-xl font-black hover:bg-teal-400 transition-all shadow-lg shadow-teal-vibrant/30 disabled:opacity-50 uppercase tracking-wider"
                                            type="button"
                                        >
                                            {loading ? 'Submitting...' : 'Complete Registration'}
                                            <CheckCircle size={16} />
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Trust Footer */}
                <div className="mt-8 flex flex-col items-center">
                    <div className="flex items-center gap-8 opacity-50">
                        <div className="flex items-center gap-1">
                            <Shield size={12} className="text-slate-500" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">GDPR Compliant</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Lock size={12} className="text-slate-500" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">SSL Encrypted</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <CheckCircle size={12} className="text-slate-500" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">ISO Certified</span>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="py-8 px-8 border-t border-white/5 bg-slate-900/50 text-center backdrop-blur-xl">
                <p className="text-slate-400 text-xs font-medium">
                    © 2024 HireSync Recruit. All rights reserved.{' '}
                    <a className="hover:text-indigo-electric transition-colors" href="#">Privacy Policy</a> •{' '}
                    <a className="hover:text-indigo-electric transition-colors" href="#">Terms of Service</a>
                </p>
            </footer>
        </div>
    );
};

export default RecruiterRegister;
