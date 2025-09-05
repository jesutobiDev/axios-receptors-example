import { axiosClient } from "../../lib/axiosClient";
import { ENDPOINTS } from "../../constants/endpoints";
import { useQuery } from "@tanstack/react-query";
import type { UserProfile } from "./settings.types";


export const useGetUserProfile = () => {
    return useQuery({
    queryKey: ["userProfile"],
    queryFn: async (): Promise<UserProfile> => {
        const response = await axiosClient.get(ENDPOINTS.USER.PROFILE);
        console.log("Fetched user profile:", response.data);
        return response.data;
    },
    retry:false
    })
}


