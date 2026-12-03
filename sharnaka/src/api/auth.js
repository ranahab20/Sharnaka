import axios from 'axios';

const BASE_URL = 'https://sharnaqa-production-3139af67.up.railway.app/api';


export const loginUser = async (credentials) => {
  const response = await axios.post(`${BASE_URL}/auth/login`, credentials);
  return response.data; 
  // هون بيرجع Object فيه: { accessToken, tokenType, user, ... }
};


export const registerUser = async (userData) => {
  const response = await axios.post(`${BASE_URL}/auth/register`, userData);
  return response.data;
};