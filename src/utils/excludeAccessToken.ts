import { ENDPOINTS } from "../constants/endpoints";


/**
 * Checks if a given request path should be excluded from receiving an access token.
 * This is based on a pre-defined list of public endpoints in the ENDPOINTS object.
 *
 * @param {string} requestPath The path of the API request (e.g., '/auth/login').
 * @returns {boolean} Returns true if the path should exclude the access token, false otherwise.
 */
export const shouldExcludeAccessToken = (requestPath: string): boolean => {
  // First, get an array of all public endpoint values from the AUTH object.
  const authEndpoints = Object.values(ENDPOINTS.AUTH);

  return authEndpoints.some(endpoint => requestPath.includes(endpoint));
};
