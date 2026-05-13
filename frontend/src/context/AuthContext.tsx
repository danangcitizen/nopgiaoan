import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import authApi from "../api/authApi";
import { useNavigate, useLocation , Navigate} from "react-router-dom";

/* =========================
   TYPES
========================= */
export interface SecurityInfo {
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  lastPasswordChangeAt: string | null;
}

export interface AuthUser {
  id: number;
  username: string;
  role: string;
  unitId: number;
  unitName: string;
  unitType: string;
  forceChangePassword: boolean;
  security?: SecurityInfo;
  lastActiveAt?: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  loading: boolean;

  login: (data: { username: string; password: string }) => Promise<void>;
  logout: () => void;

  updateSecurity: (security: SecurityInfo) => void;
  isAuthenticated: boolean;
}

/* =========================
   CONTEXT
========================= */
const AuthContext = createContext<AuthContextType | null>(null);

/* =========================
   PROVIDER
========================= */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [accessToken, setAccessToken] = useState<string | null>(
    () => localStorage.getItem("accessToken")
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  /* =================================================
     LOAD USER KHI RELOAD / REFRESH
     - me() FAIL => FORCE LOGOUT (LOCAL)
  ================================================= */
  useEffect(() => {
    if (!accessToken) {
      if(location.pathname = "helps"){ <Navigate to="/helps" />}
      setUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    authApi
      .me()
      .then((u) => {
        setUser(u);
      })
      .catch((err) => {
        console.warn("me() failed → force logout", err);

        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");

        setUser(null);
        setAccessToken(null);
      })
      .finally(() => setLoading(false));
  }, [accessToken]);

  /* =================================================
     LOAD SECURITY INFO (OPTIONAL)
  ================================================= */
  useEffect(() => {
    if (!user || user.security) return;

    authApi
      .getSecurity()
      .then((security) => {
        updateSecurity(security);
      })
      .catch(() => {
        // im lặng
      });
  }, [user]);

  /* =================================================
     LOGIN
  ================================================= */
  const login = async ({
    username,
    password,
  }: {
    username: string;
    password: string;
  }) => {
    setLoading(true);

    const res = await authApi.login({ username, password });
    const { accessToken, refreshToken, user } = res;
        
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);

    setAccessToken(accessToken);
    setUser(user);
    setLoading(false);

    if (user.forceChangePassword) {
      navigate("/change-password", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  /* =================================================
     LOGOUT (LOCAL ONLY – NO API CALL)
  ================================================= */
  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setUser(null);
    setAccessToken(null);

    navigate("/login", { replace: true });
  };

  /* =================================================
     UPDATE SECURITY
  ================================================= */
  const updateSecurity = (security: SecurityInfo) => {
    setUser((prev) => (prev ? { ...prev, security } : prev));
  };

  /* =================================================
     PROVIDER VALUE
  ================================================= */
  const value: AuthContextType = {
    user,
    accessToken,
    loading,
    login,
    logout,
    updateSecurity,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/* =========================
   HOOK
========================= */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
