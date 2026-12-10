import api from "./axios";

// Children of the logged-in parent. All functions return the payload.

// -> [child]
export const getChildren = () => api.get("/children");

// -> child
export const getChild = (id) => api.get(`/children/${id}`);

// { name, birthDate (ISO), height, stylePrefs? } -> child
export const addChild = (childData) => api.post("/children", childData);
export const createChild = addChild;

// ({ childId, childData }) -> child
export const updateChild = ({ childId, childData }) =>
  api.patch(`/children/${childId}`, childData);

export const deleteChild = (childId) => api.delete(`/children/${childId}`);
