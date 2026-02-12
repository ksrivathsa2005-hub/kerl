import axios from 'axios';

const API_BASE_URL = 'http://localhost:5024/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authService = {
    login: (data) => apiClient.post('/auth/login', data),
    registerRecruiter: (data) => apiClient.post('/auth/register-recruiter', data),
    registerApplicant: (data) => apiClient.post('/auth/register-applicant', data),
};

export const jobService = {
    getAll: (filters) => apiClient.get('/applicant/search-jobs', { params: filters }),
    getMyJobs: () => apiClient.get('/recruiter/my-jobs'),
    postJob: (data) => apiClient.post('/recruiter/post-job', data),
    editJob: (id, data) => apiClient.put(`/recruiter/edit-job/${id}`, data),
    deleteJob: (id) => apiClient.delete(`/recruiter/delete-job/${id}`),
    apply: (jobId) => apiClient.post(`/applicant/apply/${jobId}`),
    getMyApplications: () => apiClient.get('/applicant/my-applications'),
    getProfile: () => apiClient.get('/applicant/profile'),
    getRecommendedJobs: () => apiClient.get('/applicant/search-jobs', { params: { limit: 3 } }), // Mocking recommendation
    getJobById: (id) => apiClient.get(`/applicant/job/${id}`),
    getJobApplicants: (jobId) => apiClient.get(`/recruiter/job-applicants/${jobId}`),
};

export const recruiterService = {
    getProfile: () => apiClient.get('/recruiter/profile'),
    updateProfile: (data) => apiClient.put('/recruiter/profile', data),
};

export const applicantService = {
    getProfile: () => apiClient.get('/applicant/profile'),
    updateProfile: (data) => apiClient.put('/applicant/update-profile', data),
    uploadResume: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.post('/applicant/upload-resume', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
};

export const adminService = {
    getRecruiters: () => apiClient.get('/admin/recruiters'),
    toggleRecruiter: (id) => apiClient.post(`/admin/toggle-recruiter/${id}`),
    getStats: () => apiClient.get('/admin/dashboard-stats'),
};

export default apiClient;
