import { axiosClient } from "../../lib/axiosClient";
import { ENDPOINTS } from "../../constants/endpoints";
import { useMutation } from "@tanstack/react-query";
import type { LoginResponse } from "./auth.types";
import { setAccessToken, setRefreshToken } from "../../utils/tokenHandler";
import { useNavigate } from "react-router";


export const useLogin = () => {
    const navigate = useNavigate();

    return useMutation({
        mutationFn : async (data: { email: string; password: string }): Promise<LoginResponse> => {
            const response = await axiosClient.post(ENDPOINTS.AUTH.LOGIN, data);
            return response.data;
        },
        onSuccess: (data) => {
            setAccessToken(data.access_token);
            setRefreshToken(data.refresh_token);
            navigate("/profile");
        }
    })
}