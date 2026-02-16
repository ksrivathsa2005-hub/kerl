import axios from 'axios';

export const BACKEND_URL = 'http://localhost:5024';
const API_BASE_URL = `${BACKEND_URL}/api`;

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
    login: (data: any) => apiClient.post('/auth/login', data),
    registerRecruiter: (data: any) => apiClient.post('/auth/register-recruiter', data),
    registerApplicant: (data: any) => apiClient.post('/auth/register-applicant', data),
};

export const jobService = {
    getAll: (filters: any) => apiClient.get('/applicant/search-jobs', { params: filters }),
    getMyJobs: () => apiClient.get('/recruiter/my-jobs'),
    postJob: (data: any) => apiClient.post('/recruiter/post-job', data),
    editJob: (id: number, data: any) => apiClient.put(`/recruiter/edit-job/${id}`, data),
    deleteJob: (id: number) => apiClient.delete(`/recruiter/delete-job/${id}`),
    apply: (jobId: number, formData: FormData) => apiClient.post(`/applicant/apply/${jobId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getMyApplications: () => apiClient.get('/applicant/my-applications'),
    getProfile: () => apiClient.get('/applicant/profile'),
    getRecommendedJobs: () => apiClient.get('/applicant/search-jobs', { params: { pageSize: 3 } }),
    getJobById: (id: number) => apiClient.get(`/applicant/job/${id}`),
    getJobApplicants: (jobId: number) => apiClient.get(`/recruiter/job-applicants/${jobId}`),
    // Saved jobs
    getSavedJobs: () => apiClient.get('/applicant/saved-jobs'),
    saveJob: (jobId: number) => apiClient.post(`/applicant/save-job/${jobId}`),
    unsaveJob: (jobId: number) => apiClient.delete(`/applicant/unsave-job/${jobId}`),
    getSavedJobIds: () => apiClient.get('/applicant/saved-job-ids'),
};

export const recruiterService = {
    getProfile: () => apiClient.get('/recruiter/profile'),
    updateProfile: (data: any) => apiClient.put('/recruiter/profile', data),
    getDashboardStats: () => apiClient.get('/recruiter/dashboard-stats'),
    updateApplicationStatus: (applicationId: number, data: any) => apiClient.put(`/recruiter/application/${applicationId}/status`, data),
    scheduleInterview: (applicationId: number, data: any) => apiClient.post(`/recruiter/application/${applicationId}/schedule-interview`, data),
};

export const applicantService = {
    getProfile: () => apiClient.get('/applicant/profile'),
    updateProfile: (data: any) => apiClient.put('/applicant/update-profile', data),
    getJobInterests: () => apiClient.get('/applicant/job-interests'),
    updateJobInterests: (data: any) => apiClient.put('/applicant/job-interests', data),
    uploadResume: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.post('/applicant/upload-resume', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
};

export const adminService = {
    getRecruiters: () => apiClient.get('/admin/recruiters'),
    activateRecruiter: (id: number) => apiClient.post(`/admin/activate-recruiter/${id}`),
    suspendRecruiter: (id: number) => apiClient.post(`/admin/suspend-recruiter/${id}`),
    toggleRecruiter: (id: number) => apiClient.post(`/admin/toggle-recruiter/${id}`),
    getApplicants: () => apiClient.get('/admin/applicants'),
    getJobs: () => apiClient.get('/admin/jobs'),
    approveJob: (id: number) => apiClient.post(`/admin/approve-job/${id}`),
    rejectJob: (id: number, reason?: string) => apiClient.post(`/admin/reject-job/${id}`, JSON.stringify(reason), {
        headers: { 'Content-Type': 'application/json' }
    }),
    getVerifications: () => apiClient.get('/admin/verifications'),
    getStats: () => apiClient.get('/admin/dashboard-stats'),
    getRecentActivity: (count: number = 10) => apiClient.get('/admin/recent-activity', { params: { count } }),
};

// ===== Mock Interview Services =====
export const mockService = {
    getQuizzes: () => apiClient.get('/mock/quizzes'),
    getQuiz: (id: number) => apiClient.get(`/mock/quiz/${id}`),
    startSession: (quizId: number) => apiClient.post('/mock/start', { quizId }),
    submitAnswers: (sessionId: number, answers: { questionId: number; selectedOption: string }[]) =>
        apiClient.post('/mock/submit-answers', { sessionId, answers }),
    reportViolation: (sessionId: number, tabSwitchCount: number) =>
        apiClient.post('/mock/report-violation', { sessionId, tabSwitchCount }),
    uploadVideo: (sessionId: number, videoBlob: Blob) => {
        const formData = new FormData();
        formData.append('video', videoBlob, `mock_${sessionId}.webm`);
        return apiClient.post(`/mock/upload-video/${sessionId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getMySessions: () => apiClient.get('/mock/my-sessions'),
    getSessionDetail: (id: number) => apiClient.get(`/mock/session/${id}`),
};

export const adminMockService = {
    getQuizzes: () => apiClient.get('/admin/mock/quizzes'),
    getQuiz: (id: number) => apiClient.get(`/admin/mock/quiz/${id}`),
    createQuiz: (data: any) => apiClient.post('/admin/mock/quiz', data),
    updateQuiz: (id: number, data: any) => apiClient.put(`/admin/mock/quiz/${id}`, data),
    deleteQuiz: (id: number) => apiClient.delete(`/admin/mock/quiz/${id}`),
    getSessions: (status?: string) => apiClient.get('/admin/mock/sessions', { params: status ? { status } : {} }),
    getSessionDetail: (id: number) => apiClient.get(`/admin/mock/session/${id}`),
    reviewSession: (id: number, data: { interviewScore: number; feedback?: string }) =>
        apiClient.post(`/admin/mock/session/${id}/review`, data),
};

export default apiClient;
