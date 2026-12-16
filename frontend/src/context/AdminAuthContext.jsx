import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import axios from "axios";

const AdminAuthContext = createContext(null);

const BASE_URL = (
  import.meta.env.VITE_API_URL || "https://imrj.onrender.com"
).replace(/\/+$/, "");
const API_URL = `${BASE_URL}/api/auth`;

export const adminAPI = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("imrj_admin") || "null");
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(
    () => localStorage.getItem("imrj_admin_token") || ""
  );
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("imrj_admin_token");
    localStorage.removeItem("imrj_admin");
    setToken("");
    setAdmin(null);
  }, []);

  const updateAdmin = useCallback((adminData, authToken = token) => {
    setAdmin(adminData);
    setToken(authToken);
    localStorage.setItem("imrj_admin", JSON.stringify(adminData));
    if (authToken) {
      localStorage.setItem("imrj_admin_token", authToken);
    }
  }, [token]);

  useEffect(() => {
    let isMounted = true;

    const verifyToken = async () => {
      const savedToken = localStorage.getItem("imrj_admin_token");
      if (!savedToken) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/profile`, {
          timeout: 30000,
          headers: { Authorization: `Bearer ${savedToken}` },
        });
        const adminData = response.data.admin || response.data;
        if (isMounted) {
          setAdmin(adminData);
          setToken(savedToken);
          localStorage.setItem("imrj_admin", JSON.stringify(adminData));
        }
      } catch (error) {
        console.error(
          "Token Verification Error:",
          error.response?.data || error.message
        );
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("imrj_admin_token");
          localStorage.removeItem("imrj_admin");
          if (isMounted) {
            setAdmin(null);
            setToken("");
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    verifyToken();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const requestInterceptor = adminAPI.interceptors.request.use((config) => {
      const savedToken = localStorage.getItem("imrj_admin_token");
      if (savedToken) {
        config.headers.Authorization = `Bearer ${savedToken}`;
      }
      return config;
    });
    return () => adminAPI.interceptors.request.eject(requestInterceptor);
  }, []);

  useEffect(() => {
    const responseInterceptor = adminAPI.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) logout();
        return Promise.reject(error);
      }
    );
    return () => adminAPI.interceptors.response.eject(responseInterceptor);
  }, [logout]);

  const login = async (email, password) => {
    try {
      const response = await axios.post(
        `${API_URL}/login`,
        { email, password },
        {
          timeout: 30000,
          headers: { "Content-Type": "application/json" },
        }
      );
      const authToken = response.data.token;
      const adminData = response.data.admin;
      if (!authToken || !adminData) {
        throw new Error("Invalid login response from server.");
      }
      updateAdmin(adminData, authToken);
      return response.data;
    } catch (error) {
      console.error(
        "Admin Login Error:",
        error.response?.data || error.message
      );
      throw error;
    }
  };

  const isAuthenticated = Boolean(token && admin);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        token,
        loading,
        login,
        logout,
        updateAdmin,
        isAuthenticated,
        adminAPI,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return context;
};

export default AdminAuthContext;
