
import axios from "axios";
import { getToken } from "../utils/token-storage";

const BASE_URL = "https://sharnaqa-production.up.railway.app/api";

export const getChildren = async () => {
  const token = getToken();

  const response = await axios.get(`${BASE_URL}/children`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },  
  });
console.log("Full Axios response:", response);
  console.log("Response data:", response.data);
  console.log("Children array:", response.data.data);

  return response.data;
};

export const addChild = async (childData) => {
  const token = getToken();

  const response = await axios.post(
    `${BASE_URL}/children`,
    childData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
