import { getItem, setItem, removeItem } from "./useLocalStorage";


export const getAccessToken = (): string | null => {
  return getItem<string>("accessToken");
}
export const setAccessToken = (token: string): void => {
  setItem<string>("accessToken", token);
}
export const removeAccessToken = (): void => {
  removeItem("accessToken");
}   

export const getRefreshToken = (): string | null => {
  return getItem<string>("refreshToken");
}       

export const setRefreshToken = (token: string): void => {
  setItem<string>("refreshToken", token);
}

export const removeRefreshToken = (): void => {
  removeItem("refreshToken");
}