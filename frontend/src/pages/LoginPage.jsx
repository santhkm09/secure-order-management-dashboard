import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginRequested, registerRequested } from "../features/auth/authSlice";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((auth) => auth.auth);

  useEffect(() => {
    if (auth.token) navigate("/");
  }, [auth.token, navigate]);

  const validate = () => {
    const nextErrors = {};
    if (mode === "register" && !name.trim())
      nextErrors.name = "Name is required.";
    if (!emailPattern.test(email.trim()))
      nextErrors.email = "Please enter a valid email address.";
    if (mode === "register") {
      if (password.trim().length < 12)
        nextErrors.password = "Password must be at least 12 characters.";
      else if (!passwordPattern.test(password)) {
        nextErrors.password =
          "Password must include uppercase, lowercase, number, and special character.";
      }
    } else if (password.trim().length < 8)
      nextErrors.password = "Password must be at least 8 characters.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    if (mode === "register") {
      dispatch(
        registerRequested({ name: name.trim(), email: email.trim(), password }),
      );
      return;
    }
    dispatch(loginRequested({ email: email.trim(), password }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setPassword("");
    if (nextMode === "register") {
      setName("");
      setEmail("");
    } else {
      setEmail("");
    }
  };

  return (
    <main className="center">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Secure Orders</h1>
        <p className="subtitle">
          {mode === "register"
            ? "Create your account to start managing orders securely."
            : "Sign in to manage your orders securely."}
        </p>

        <div className="auth-toggle">
          <button
            type="button"
            className={mode === "login" ? "" : "secondary"}
            onClick={() => switchMode("login")}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "register" ? "" : "secondary"}
            onClick={() => switchMode("register")}
          >
            Register
          </button>
        </div>

        {mode === "register" && (
          <>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </>
        )}

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email && <p className="field-error">{errors.email}</p>}

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {errors.password && <p className="field-error">{errors.password}</p>}

        {auth.error && <p className="error">{auth.error}</p>}
        <button type="submit">
          {auth.loading
            ? mode === "register"
              ? "Registering..."
              : "Signing in..."
            : mode === "register"
              ? "Register"
              : "Sign in"}
        </button>
      </form>
    </main>
  );
}
