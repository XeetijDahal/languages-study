// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Home from "./pages/Home";
import CategoryPage from "./pages/CategoryPage";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebaseConfig";
import { ToastContainer } from "react-toastify";

export default function App() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) return <div className="center">Loading...</div>;

  return (
    <>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={user ? <Home user={user} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/category/:categoryId"
        element={user ? <CategoryPage user={user} /> : <Navigate to="/login" replace />}
      />
      
    </Routes>
    <ToastContainer
      position="top-right"
      autoClose={2000}
      />
    </>
  );
}
