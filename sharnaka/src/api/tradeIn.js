
import api from "./axios";

export const createTradeInRequest = async (data) => {
  const response = await api.post("/trade-in", data);
  return response.data;
};
