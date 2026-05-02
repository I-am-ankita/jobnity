import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('jobnity_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('jobnity_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const registerUser   = (d) => API.post('/auth/register', d);
export const loginUser      = (d) => API.post('/auth/login', d);
export const getMe          = ()  => API.get('/auth/me');
export const updateProfile  = (d) => API.put('/auth/profile', d);

// Jobs
export const getJobs        = (p) => API.get('/jobs', { params: p });
export const createJob      = (d) => API.post('/jobs', d);
export const updateJob      = (id, d) => API.put(`/jobs/${id}`, d);
export const deleteJob      = (id) => API.delete(`/jobs/${id}`);
export const getJobStats    = ()  => API.get('/jobs/stats');

// Resume
export const getResume      = ()  => API.get('/resume');
export const saveResume     = (d) => API.put('/resume', d);
export const trackDownload  = ()  => API.post('/resume/download');

// Community
export const getPosts       = (p) => API.get('/posts', { params: p });
export const getPost        = (id) => API.get(`/posts/${id}`);
export const createPost     = (d) => API.post('/posts', d);
export const likePost       = (id) => API.post(`/posts/${id}/like`);
export const addComment     = (id, text) => API.post(`/posts/${id}/comment`, { text });
export const bookmarkPost   = (id) => API.post(`/posts/${id}/bookmark`);

// Payment
export const activateDemoPremium = () => API.post('/payment/demo-activate');
