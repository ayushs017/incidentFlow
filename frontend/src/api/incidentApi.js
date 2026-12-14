import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

function extractErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message === 'Network Error') {
    return 'Unable to reach IncidentFlow API. Make sure the backend server is running.';
  }
  return error.message || 'An unexpected error occurred';
}

export async function fetchIncidents(params = {}) {
  try {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        cleanParams[key] = value;
      }
    });
    const response = await apiClient.get('/incidents', { params: cleanParams });
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function fetchIncidentById(id) {
  try {
    const response = await apiClient.get(`/incidents/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function createIncident(payload) {
  try {
    const response = await apiClient.post('/incidents', payload);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function updateIncident(id, payload) {
  try {
    const response = await apiClient.put(`/incidents/${id}`, payload);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function deleteIncident(id) {
  try {
    const response = await apiClient.delete(`/incidents/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}
