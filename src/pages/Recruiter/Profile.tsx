import React, { useState, useEffect } from 'react';
import { recruiterService } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    Building2,
    Mail,
    Phone,
    FileText,
    CreditCard,
    Globe,
    MapPin,
    Edit2,
    Save,
    X
} from 'lucide-react';

const RecruiterProfile: React.FC = () => {
    const [profile, setProfile] = useState<any>(null);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState<any>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await recruiterService.getProfile();
            setProfile(response.data);
            setFormData(response.data);
        } catch (err) {
            console.error('Failed to fetch profile', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        try {
            await recruiterService.updateProfile(formData);
            setProfile(formData);
            setEditMode(false);
            notify.success('Profile updated successfully!');
        } catch (err) {
            notify.error('Failed to update profile');
        }
    };

    const handleCancel = () => {
        setFormData(profile);
        setEditMode(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-navy flex items-center justify-center">
                <div className="text-white text-xl font-bold">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-dark-navy p-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-wider">Company Profile</h1>
                        <p className="text-slate-400 mt-1 font-medium">Manage your company information</p>
                    </div>
                    {!editMode ? (
                        <button
                            onClick={() => setEditMode(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-electric text-white rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/30 uppercase tracking-wider"
                        >
                            <Edit2 size={18} />
                            Edit Profile
                        </button>
                    ) : (
                        <div className="flex gap-3">
                            <button
                                onClick={handleCancel}
                                className="flex items-center gap-2 px-6 py-3 bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-600 transition-all uppercase tracking-wider"
                            >
                                <X size={18} />
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="flex items-center gap-2 px-6 py-3 bg-teal-vibrant text-dark-navy rounded-xl font-bold hover:bg-teal-400 transition-all shadow-lg shadow-teal-vibrant/30 uppercase tracking-wider"
                            >
                                <Save size={18} />
                                Save Changes
                            </button>
                        </div>
                    )}
                </div>

                {/* Profile Sections */}
                <div className="space-y-6">
                    {/* Company Information */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <h2 className="text-xl font-black text-white mb-6 uppercase tracking-wider flex items-center gap-3">
                            <Building2 size={24} className="text-indigo-electric" />
                            Company Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Company Name</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="companyName"
                                        value={formData.companyName || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.companyName}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Company Type</label>
                                {editMode ? (
                                    <select
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="companyType"
                                        value={formData.companyType || ''}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Type</option>
                                        <option value="Startup">Startup</option>
                                        <option value="SME">SME</option>
                                        <option value="Enterprise">Enterprise</option>
                                        <option value="Agency">Agency</option>
                                    </select>
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.companyType || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Contact Number</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="contactNumber"
                                        value={formData.contactNumber || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.contactNumber || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Username</label>
                                <p className="text-slate-400 font-medium px-4 py-2.5">{profile.username}</p>
                            </div>
                        </div>
                    </section>

                    {/* Business Verification */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <h2 className="text-xl font-black text-white mb-6 uppercase tracking-wider flex items-center gap-3">
                            <FileText size={24} className="text-indigo-electric" />
                            Business Verification
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Official Email</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="officialEmail"
                                        type="email"
                                        value={formData.officialEmail || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.officialEmail}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Website URL</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="websiteURL"
                                        type="url"
                                        value={formData.websiteURL || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.websiteURL || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Business Registration Number</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="businessRegistrationNumber"
                                        value={formData.businessRegistrationNumber || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.businessRegistrationNumber || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">PAN Number</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="panNumber"
                                        value={formData.panNumber || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.panNumber || 'Not specified'}</p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Address Details */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <h2 className="text-xl font-black text-white mb-6 uppercase tracking-wider flex items-center gap-3">
                            <MapPin size={24} className="text-indigo-electric" />
                            Address Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-3">
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Registered Address</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="registeredAddress"
                                        value={formData.registeredAddress || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.registeredAddress || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Country</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="country"
                                        value={formData.country || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.country || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">State</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="state"
                                        value={formData.state || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.state || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">City</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="city"
                                        value={formData.city || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.city || 'Not specified'}</p>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default RecruiterProfile;
