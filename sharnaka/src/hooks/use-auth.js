
import { useMutation } from "@tanstack/react-query";

import { loginUser, registerUser } from "../api/auth";

import {
  setToken,
  setRefreshToken,
  setUser,
} from "../utils/token-storage";

export const useLogin = () => {
  return useMutation({
    mutationFn: loginUser,

    onSuccess: (responseData) => {
      const data = responseData?.data ?? responseData;

      if (data?.accessToken) {
        setToken(data.accessToken);
      }

      if (data?.refreshToken) {
        setRefreshToken(data.refreshToken);
      }

      if (data?.user) {
        setUser(data.user);
      }
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: registerUser,
  });
};
