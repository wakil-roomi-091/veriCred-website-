const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("vericred_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth
  registerUniversity: async (data) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  loginUniversity: async (data) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getProfile: async () => {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Events
  createEvent: async (data) => {
    const res = await fetch(`${API_BASE}/events`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getEvents: async () => {
    const res = await fetch(`${API_BASE}/events`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Students
  registerStudent: async (data) => {
    const res = await fetch(`${API_BASE}/students`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getStudents: async () => {
    const res = await fetch(`${API_BASE}/students`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Credentials
  recordIssuance: async (data) => {
    const res = await fetch(`${API_BASE}/credentials/record-issuance`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  recordRevocation: async (data) => {
    const res = await fetch(`${API_BASE}/credentials/record-revocation`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getIssuedCredentials: async () => {
    const res = await fetch(`${API_BASE}/credentials/issued`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  getStudentCredentials: async (wallet) => {
    const res = await fetch(`${API_BASE}/credentials/student/${wallet}`);
    return res.json();
  },

  getPublicMetadata: async (credentialId) => {
    const res = await fetch(`${API_BASE}/credentials/public/${credentialId}`);
    return res.json();
  },
};
