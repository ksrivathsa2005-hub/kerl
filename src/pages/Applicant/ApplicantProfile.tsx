import React, { useState, useEffect } from 'react';
import { applicantService } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    User,
    Mail,
    Phone,
    Linkedin,
    GraduationCap,
    Briefcase,
    Edit2,
    Save,
    X,
    Plus,
    FileText,
    Bell
} from 'lucide-react';

const ApplicantProfile: React.FC = () => {
    const [profile, setProfile] = useState<any>(null);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState<any>({});
    const [skills, setSkills] = useState<string[]>([]);
    const [skillInput, setSkillInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [jobInterests, setJobInterests] = useState<string[]>([]);
    const [jobInterestInput, setJobInterestInput] = useState('');
    const [receiveNotifications, setReceiveNotifications] = useState(true);
    const [editingInterests, setEditingInterests] = useState(false);

    useEffect(() => {
        fetchProfile();
        fetchJobInterests();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await applicantService.getProfile();
            setProfile(response.data);
            setFormData(response.data);
            setSkills(response.data.skills ? response.data.skills.split(', ') : []);
        } catch (err) {
            console.error('Failed to fetch profile', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchJobInterests = async () => {
        try {
            const response = await applicantService.getJobInterests();
            setJobInterests(response.data.jobInterests || []);
            setReceiveNotifications(response.data.receiveNotifications ?? true);
        } catch (err) {
            console.error('Failed to fetch job interests', err);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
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

    const handleAddJobInterest = () => {
        if (jobInterestInput.trim() && !jobInterests.includes(jobInterestInput.trim())) {
            setJobInterests([...jobInterests, jobInterestInput.trim()]);
            setJobInterestInput('');
        }
    };

    const handleRemoveJobInterest = (interest: string) => {
        setJobInterests(jobInterests.filter(s => s !== interest));
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (editingInterests) {
                handleAddJobInterest();
            } else {
                handleAddSkill();
            }
        }
    };

    const handleSave = async () => {
        try {
            await applicantService.updateProfile({
                ...formData,
                skills: skills.join(', ')
            });
            setProfile({ ...formData, skills: skills.join(', ') });
            setEditMode(false);
            notify.success('Profile updated successfully!');
        } catch (err) {
            notify.error('Failed to update profile');
        }
    };

    const handleSaveJobInterests = async () => {
        try {
            await applicantService.updateJobInterests({
                jobInterests,
                receiveNotifications
            });
            setEditingInterests(false);
            notify.success('Job interests updated successfully!');
        } catch (err) {
            notify.error('Failed to update job interests');
        }
    };

    const handleCancel = () => {
        setFormData(profile);
        setSkills(profile.skills ? profile.skills.split(', ') : []);
        setEditMode(false);
    };

    const handleCancelInterests = async () => {
        await fetchJobInterests();
        setEditingInterests(false);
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
                        <h1 className="text-3xl font-black text-white uppercase tracking-wider">My Profile</h1>
                        <p className="text-slate-400 mt-1 font-medium">Manage your professional information</p>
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
                    {/* Personal Information */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <h2 className="text-xl font-black text-white mb-6 uppercase tracking-wider flex items-center gap-3">
                            <User size={24} className="text-indigo-electric" />
                            Personal Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Full Name</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="fullName"
                                        value={formData.fullName || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.fullName}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Email</label>
                                <p className="text-slate-400 font-medium px-4 py-2.5">{profile.email}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Phone Number</label>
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
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">LinkedIn Profile</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="linkedInURL"
                                        value={formData.linkedInURL || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.linkedInURL || 'Not specified'}</p>
                                )}
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Address</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="address"
                                        value={formData.address || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.address || 'Not specified'}</p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Educational Details */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <h2 className="text-xl font-black text-white mb-6 uppercase tracking-wider flex items-center gap-3">
                            <GraduationCap size={24} className="text-indigo-electric" />
                            Educational Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">University / Institution</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="college"
                                        value={formData.college || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.college || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Degree</label>
                                {editMode ? (
                                    <select
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="degree"
                                        value={formData.degree || ''}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Degree</option>
                                        <option value="Bachelor's Degree">Bachelor's Degree</option>
                                        <option value="Master's Degree">Master's Degree</option>
                                        <option value="PhD">PhD</option>
                                        <option value="Associate Degree">Associate Degree</option>
                                    </select>
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.degree || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Graduation Year</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="yearOfPassing"
                                        type="number"
                                        value={formData.yearOfPassing || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.yearOfPassing || 'Not specified'}</p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Professional Details */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <h2 className="text-xl font-black text-white mb-6 uppercase tracking-wider flex items-center gap-3">
                            <Briefcase size={24} className="text-indigo-electric" />
                            Professional Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Current Job Title</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="currentJobTitle"
                                        value={formData.currentJobTitle || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.currentJobTitle || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Current Company</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="currentCompany"
                                        value={formData.currentCompany || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.currentCompany || 'Not specified'}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Years of Experience</label>
                                {editMode ? (
                                    <input
                                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-indigo-electric/50 focus:border-indigo-electric transition-all text-white font-medium"
                                        name="yearsOfExperience"
                                        type="number"
                                        value={formData.yearsOfExperience || ''}
                                        onChange={handleChange}
                                    />
                                ) : (
                                    <p className="text-white font-medium px-4 py-2.5">{profile.yearsOfExperience || 'Not specified'} years</p>
                                )}
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Skills</label>
                                {editMode ? (
                                    <>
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
                                    </>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {skills.length > 0 ? skills.map((skill) => (
                                            <span key={skill} className="px-3 py-1 bg-indigo-electric/20 text-indigo-electric rounded-full text-sm font-bold border border-indigo-electric/30">
                                                {skill}
                                            </span>
                                        )) : <p className="text-slate-400 font-medium px-4 py-2.5">No skills added</p>}
                                    </div>
                                )}
                            </div>
                            {profile.resumeUrl && (
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Resume</label>
                                    <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-electric/10 text-indigo-electric rounded-xl font-bold hover:bg-indigo-electric/20 transition-all border border-indigo-electric/30">
                                        <FileText size={18} />
                                        View Resume
                                    </a>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Job Interests & Notifications */}
                    <section className="glass-card rounded-2xl p-8 border-white/5">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
                                <Bell size={24} className="text-teal-vibrant" />
                                Job Interests & Notifications
                            </h2>
                            {!editingInterests && (
                                <button
                                    onClick={() => setEditingInterests(true)}
                                    className="flex items-center gap-2 px-4 py-2 bg-indigo-electric text-white rounded-lg font-bold hover:bg-indigo-600 transition-all text-sm"
                                >
                                    <Edit2 size={16} />
                                    Edit
                                </button>
                            )}
                        </div>

                        <div className="space-y-6">
                            {/* Job Interests */}
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Skills You're Interested In</label>
                                <p className="text-slate-400 text-sm mb-4">Add skills that match job opportunities you want to be notified about</p>
                                {editingInterests ? (
                                    <>
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {jobInterests.map((interest) => (
                                                <span key={interest} className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-vibrant/20 text-teal-vibrant rounded-full text-sm font-bold border border-teal-vibrant/30">
                                                    {interest}
                                                    <button onClick={() => handleRemoveJobInterest(interest)} type="button" className="hover:text-white transition-colors">
                                                        <X size={14} />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-2 mb-4">
                                            <input
                                                className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:ring-2 focus:ring-teal-vibrant/50 focus:border-teal-vibrant transition-all text-white placeholder-slate-500 font-medium"
                                                placeholder="e.g., React, Python, AWS (press Enter to add)"
                                                type="text"
                                                value={jobInterestInput}
                                                onChange={(e) => setJobInterestInput(e.target.value)}
                                                onKeyPress={(e) => {
                                                    setEditingInterests(true);
                                                    handleKeyPress(e);
                                                }}
                                            />
                                            <button
                                                onClick={handleAddJobInterest}
                                                type="button"
                                                className="px-4 py-2.5 bg-teal-vibrant text-dark-navy rounded-xl font-bold hover:bg-teal-400 transition-all"
                                            >
                                                <Plus size={20} />
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {jobInterests.length > 0 ? jobInterests.map((interest) => (
                                            <span key={interest} className="px-3 py-1 bg-teal-vibrant/20 text-teal-vibrant rounded-full text-sm font-bold border border-teal-vibrant/30">
                                                {interest}
                                            </span>
                                        )) : <p className="text-slate-400 font-medium px-4 py-2.5">No job interests added yet</p>}
                                    </div>
                                )}
                            </div>

                            {/* Notification Preference */}
                            <div className="border-t border-white/10 pt-6">
                                <div className="flex items-center gap-4">
                                    <div className="flex-1">
                                        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-1">Notification Preference</h3>
                                        <p className="text-sm text-slate-400">Receive email alerts when jobs matching your interests are posted</p>
                                    </div>
                                    {editingInterests ? (
                                        <button
                                            onClick={() => setReceiveNotifications(!receiveNotifications)}
                                            className={`px-6 py-2.5 rounded-xl font-bold transition-all ${
                                                receiveNotifications
                                                    ? 'bg-teal-vibrant text-dark-navy'
                                                    : 'bg-slate-700 text-white'
                                            }`}
                                        >
                                            {receiveNotifications ? 'Enabled' : 'Disabled'}
                                        </button>
                                    ) : (
                                        <div className="px-4 py-2">
                                            <span className={`px-4 py-2 rounded-xl font-bold text-sm ${
                                                receiveNotifications
                                                    ? 'bg-teal-vibrant/20 text-teal-vibrant'
                                                    : 'bg-slate-700/20 text-slate-400'
                                            }`}>
                                                {receiveNotifications ? 'Enabled' : 'Disabled'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            {editingInterests && (
                                <div className="border-t border-white/10 pt-6 flex gap-3 justify-end">
                                    <button
                                        onClick={handleCancelInterests}
                                        className="flex items-center gap-2 px-6 py-3 bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-600 transition-all uppercase tracking-wider"
                                    >
                                        <X size={18} />
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSaveJobInterests}
                                        className="flex items-center gap-2 px-6 py-3 bg-teal-vibrant text-dark-navy rounded-xl font-bold hover:bg-teal-400 transition-all shadow-lg shadow-teal-vibrant/30 uppercase tracking-wider"
                                    >
                                        <Save size={18} />
                                        Save Interests
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default ApplicantProfile;

