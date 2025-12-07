// src/pages/Login.js
import React from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { useNavigate } from "react-router-dom";
import Logo from './logo.png'
import { toast } from "react-toastify";

export default function Login() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Loggedin Successfully')
      navigate("/");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="auth-page center">
      <form className="card">
        {/* Logo */}
        <div className="login-logo">
          <img src={Logo} alt="Logo" />
        </div>

        <h2>Login Page</h2>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" onClick={submit}>Login</button>
      </form>
    </div>
  );
}
