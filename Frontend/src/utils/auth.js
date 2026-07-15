export const saveToken = (token) => {
    localStorage.setItem("access_Token", token.access);
    localStorage.setItem("refreshToken", token.refresh);
};

export const clearToken = () => {
    localStorage.removeItem("access_Token");
    localStorage.removeItem("refreshToken");
};

export const getAccessToken = () => {
    return localStorage.getItem("access_Token");
};

export const authFetch = async (URL, options = {}) => {
    const token = getAccessToken();
    const headers = options.headers ? {...options.headers}:{}; 
    if (token) headers["Authorization"] = `Bearer ${token}`;
    headers["Content-Type"]  = "application/json";

    return fetch(URL, {
        ...options,
        headers,
    });
}
