
import api from "./axios"; // Adjust this path to your Axios file

// GET all children belonging to the logged-in parent
export const getChildren = async () => {
  const response = await api.get("/children");
  return response.data;
};

// POST - Add a child
export const addChild = async (childData) => {
  const response = await api.post("/children", childData);
  return response.data;
};

// PATCH - Update a child
export const updateChild = async ({ childId, childData }) => {
  const response = await api.patch(`/children/${childId}`, childData);
  return response.data;
};

// DELETE - Delete a child
export const deleteChild = async (childId) => {
  const response = await api.delete(`/children/${childId}`);
  return response.data;
};
