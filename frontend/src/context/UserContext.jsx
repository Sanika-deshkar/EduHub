import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api";
import toast, { Toaster } from "react-hot-toast";

const UserContext = createContext();

export const UserContextProvider = ({ children }) => {
  const [user, setUser] = useState(null); 
  const [isAuth, setIsAuth] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loginUser(email, password, navigate, fetchMyCourse) {
  setBtnLoading(true);
  try {
    const { data } = await api.post("/api/user/login", { email, password });

    
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    toast.success(data.message);
    setUser(data.user);
    setIsAuth(true);

    if (fetchMyCourse) {
      await fetchMyCourse();
    }
    navigate("/");
  } catch (error) {
    setIsAuth(false);
    toast.error(error.response?.data?.message || "Login Failed");
  } finally {
    setBtnLoading(false);
  }
}

  async function registerUser(name, email, password, navigate) {
    setBtnLoading(true);
    try {
      const { data } = await api.post("/api/user/register", { name, email, password });

      toast.success(data.message);
      setBtnLoading(false);
      navigate("/login");
    } catch (error) {
      setBtnLoading(false);
      toast.error(error.response?.data?.message || "Registration Failed");
    }
  }

  const fetchUser = useCallback(async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    setIsAuth(false);
    setUser(null);
    setLoading(false);
    return;
  }

  try {
    const { data } = await api.get("/api/user/me");
    setIsAuth(true);
    setUser(data.user);
  } catch (error) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    setIsAuth(false);
    setUser(null);
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    api
      .get("/api/user/me")
      .then(({ data }) => {
        if (!cancelled) {
          setIsAuth(true);
          setUser(data.user);
        }
      })
      .catch((error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
        if (!cancelled) {
          setIsAuth(false);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        setIsAuth,
        isAuth,
        loginUser,
        btnLoading,
        loading,
        registerUser,
        fetchUser,
      }}
    >
      {children}
      <Toaster />
    </UserContext.Provider>
  );
};

export const UserData = () => useContext(UserContext);