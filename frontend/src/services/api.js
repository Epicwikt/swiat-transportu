import axios from 'axios';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const api = axios.create({ baseURL: API_BASE });

export function setToken(token){
  if(token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete api.defaults.headers.common['Authorization'];
}

export async function register(data){ return api.post('/api/register', data).then(r=>r.data); }
export async function login(data){ return api.post('/api/login', data).then(r=>r.data); }
export async function uploadPhoto(formData, onUploadProgress){ return api.post('/api/photos', formData, { headers: { 'Content-Type': 'multipart/form-data' }, onUploadProgress }).then(r=>r.data); }
export async function getPhotos(){ return api.get('/api/photos').then(r=>r.data); }
export async function myUploads(){ return api.get('/api/photos/my').then(r=>r.data); }
export async function getAnnouncements(){ return api.get('/api/announcements').then(r=>r.data); }
export async function postAnnouncement(data){ return api.post('/api/announcements', data).then(r=>r.data); }
export { api };