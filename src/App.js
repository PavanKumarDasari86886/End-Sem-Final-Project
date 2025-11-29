// src/App.jsx
import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { auth, db } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";
import {
  doc,
  setDoc,
  serverTimestamp,
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
} from "firebase/firestore";

/* ---------- SHARED PAGE BACKGROUND STYLE ---------- */
const pageBgStyle = {
  minHeight: "100vh",
  background: "radial-gradient(circle at top, #9333ea, #030712)",
  color: "#f9fafb",
};

/* Google provider for Google Sign-In */
const googleProvider = new GoogleAuthProvider();

/* ============= ROOT APP WITH ROUTES ============= */

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  if (authLoading) {
    return (
      <div
        className="auth-page"
        style={{
          ...pageBgStyle,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
        }}
      >
        <div
          style={{
            background: "#020617",
            padding: "1.2rem 1.6rem",
            borderRadius: "999px",
            boxShadow: "0 25px 60px rgba(0,0,0,0.7)",
            minWidth: "260px",
            textAlign: "center",
            fontSize: "0.95rem",
          }}
        >
          Checking login status…
        </div>
      </div>
    );
  }

  const role = localStorage.getItem("userRole"); // "STUDENT" | "ADMIN" | null

  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />

      <Route
        path="/student"
        element={
          currentUser && role === "STUDENT" ? (
            <StudentDashboard />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      <Route
        path="/admin"
        element={
          currentUser && role === "ADMIN" ? (
            <AdminDashboard />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

/* ============= AUTH PAGE (LOGIN + SIGNUP WRAPPER) ============= */

function AuthPage() {
  const [mode, setMode] = useState("login");

  return (
    <div className="auth-page" style={pageBgStyle}>
      <div
        className="auth-card"
        style={{
          margin: "0 auto",
          marginTop: "2.5rem",
          marginBottom: "2.5rem",
          maxWidth: "1120px",
          width: "100%",
          borderRadius: "1.5rem",
          overflow: "hidden",
          display: "flex",
          boxShadow: "0 35px 80px rgba(0,0,0,0.7)",
          background:
            "linear-gradient(145deg, rgba(15,23,42,0.98), rgba(15,23,42,0.96))",
        }}
      >
        {/* LEFT PANEL – Project info */}
        <div
          className="auth-left"
          style={{
            flex: 1.15,
            padding: "2.4rem 2.6rem",
            background:
              "radial-gradient(circle at top left, #facc15 0, #1f2937 40%, #020617 100%)",
            color: "#f9fafb",
            borderRight: "1px solid rgba(148,163,184,0.4)",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: "2.4rem",
              letterSpacing: "0.16em",
            }}
          >
            SEAMS
          </h1>
          <p
            style={{
              margin: "0.35rem 0 0.9rem",
              fontSize: "0.95rem",
              color: "#fbbf24",
            }}
          >
            Student Extracurricular Achievement Management System
          </p>

          <h3
            style={{
              margin: 0,
              fontSize: "0.88rem",
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "#fde68a",
            }}
          >
            FEDF-PS45
          </h3>
          <p
            style={{
              margin: "0.6rem 0 1.3rem",
              fontSize: "0.9rem",
              color: "#e5e7eb",
              lineHeight: 1.55,
            }}
          >
            A web-based platform to record and manage student extracurricular
            achievements such as awards, recognitions, and participation, to
            showcase accomplishments beyond academics.
          </p>

          <div className="role-summary">
            <h4
              style={{
                margin: "0 0 0.5rem",
                fontSize: "1rem",
                color: "#feeec3",
              }}
            >
              System Roles
            </h4>
            <ul
              style={{
                margin: 0,
                paddingLeft: "1.2rem",
                fontSize: "0.9rem",
                color: "#fef9c3",
              }}
            >
              <li style={{ marginBottom: "0.4rem" }}>
                <strong>Admin:</strong> Record extracurricular achievements,
                update participation data, generate reports.
              </li>
              <li>
                <strong>Student:</strong> View & track their own achievements,
                showcase participation & awards.
              </li>
            </ul>
          </div>
        </div>

        {/* RIGHT PANEL – Login / Signup */}
        <div
          className="auth-right"
          style={{
            flex: 1,
            padding: "2.4rem 2.6rem",
            background: "#020617",
            color: "#f9fafb",
          }}
        >
          <div
            className="auth-toggle"
            style={{
              display: "inline-flex",
              borderRadius: "999px",
              border: "1px solid rgba(148,163,184,0.6)",
              overflow: "hidden",
              marginBottom: "1.6rem",
            }}
          >
            <button
              className={mode === "login" ? "auth-tab active" : "auth-tab"}
              onClick={() => setMode("login")}
              style={{
                border: "none",
                padding: "0.45rem 1.6rem",
                cursor: "pointer",
                fontSize: "0.9rem",
                background:
                  mode === "login"
                    ? "linear-gradient(135deg, #facc15, #f97316)"
                    : "transparent",
                color: mode === "login" ? "#111827" : "#9ca3af",
              }}
            >
              Login
            </button>
            <button
              className={mode === "signup" ? "auth-tab active" : "auth-tab"}
              onClick={() => setMode("signup")}
              style={{
                border: "none",
                padding: "0.45rem 1.6rem",
                cursor: "pointer",
                fontSize: "0.9rem",
                background:
                  mode === "signup"
                    ? "linear-gradient(135deg, #facc15, #f97316)"
                    : "transparent",
                color: mode === "signup" ? "#111827" : "#9ca3af",
              }}
            >
              Sign Up
            </button>
          </div>

          {mode === "login" ? <LoginForm /> : <SignupForm />}
        </div>
      </div>
    </div>
  );
}

/* ============= LOGIN FORM (Email/Password + Google + Custom CAPTCHA) ============= */

function LoginForm() {
  const [role, setRole] = useState("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  // Custom numeric CAPTCHA
  const [captcha, setCaptcha] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");

  const navigate = useNavigate();

  // Generate a 5-digit numeric captcha
  const generateCaptcha = () => {
    let code = "";
    const digits = "0123456789";
    for (let i = 0; i < 5; i++) {
      const idx = Math.floor(Math.random() * digits.length);
      code += digits[idx];
    }
    setCaptcha(code);
    setCaptchaInput("");
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!captchaInput.trim()) {
      setMessage("⚠️ Please enter the captcha code.");
      return;
    }
    if (captchaInput.trim() !== captcha) {
      setMessage("❌ Captcha does not match. Try again.");
      generateCaptcha();
      return;
    }

    setMessage("Logging in...");

    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const user = userCred.user;

      localStorage.setItem("userRole", role);
      navigate(role === "ADMIN" ? "/admin" : "/student");

      setMessage(`✅ Logged in: ${user.email}`);
    } catch (err) {
      console.error(err);
      setMessage("❌ Error: " + err.message);
      generateCaptcha();
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setMessage("Connecting to Google...");
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      localStorage.setItem("userRole", "STUDENT");
      navigate("/student");

      setMessage(`✅ Google Login: ${user.email}`);
    } catch (err) {
      console.error(err);
      setMessage("❌ Google Sign-In failed");
    }
  };

  return (
    <form className="auth-form" onSubmit={handleLogin}>
      <h2 style={{ margin: 0, fontSize: "1.5rem" }}>Login</h2>
      <p
        className="auth-subtitle"
        style={{ margin: "0.3rem 0 1rem", fontSize: "0.85rem", color: "#9ca3af" }}
      >
        Choose your role and login to manage extracurricular achievements.
      </p>

      <label className="auth-label" style={{ fontSize: "0.8rem" }}>
        Role
      </label>
      <select
        className="auth-input"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        style={inputStyle}
      >
        <option value="STUDENT">Student</option>
        <option value="ADMIN">Admin</option>
      </select>

      <label className="auth-label" style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}>
        Email
      </label>
      <input
        type="email"
        className="auth-input"
        placeholder="Enter your registered email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={inputStyle}
      />

      <label className="auth-label" style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}>
        Password
      </label>
      <input
        type="password"
        className="auth-input"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        style={inputStyle}
      />

      {/* Custom CAPTCHA */}
      <label
        className="auth-label"
        style={{ fontSize: "0.8rem", marginTop: "0.8rem" }}
      >
        Captcha*
      </label>
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
          marginTop: "0.2rem",
        }}
      >
        <div
          style={{
            minWidth: "120px",
            padding: "0.45rem 0.6rem",
            borderRadius: "0.4rem",
            background:
              "repeating-linear-gradient(45deg,#fee2e2,#fee2e2 4px,#fecaca 4px,#fecaca 8px)",
            border: "1px solid #f97373",
            fontFamily: "monospace",
            fontSize: "1.15rem",
            letterSpacing: "0.35em",
            textAlign: "center",
            color: "#111827",
            userSelect: "none",
          }}
        >
          {captcha.split("").join(" ")}
        </div>

        <input
          type="text"
          className="auth-input"
          placeholder="Enter code"
          value={captchaInput}
          onChange={(e) => setCaptchaInput(e.target.value)}
          style={{ ...inputStyle, flex: 1 }}
          required
        />

        <button
          type="button"
          onClick={generateCaptcha}
          className="small-btn"
          style={{
            padding: "0.35rem 0.7rem",
            borderRadius: "999px",
            border: "none",
            background: "linear-gradient(135deg, #facc15, #f97316)",
            color: "#111827",
            fontSize: "0.8rem",
            cursor: "pointer",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          ↻
        </button>
      </div>

      <button
        className="auth-button"
        type="submit"
        style={{
          marginTop: "1rem",
          padding: "0.55rem 0.9rem",
          borderRadius: "0.7rem",
          border: "none",
          background: "linear-gradient(135deg, #7c3aed, #a855f7)",
          color: "#f9fafb",
          fontWeight: 500,
          cursor: "pointer",
          fontSize: "0.95rem",
          width: "100%",
        }}
      >
        Login
      </button>

      <button
        type="button"
        onClick={handleGoogleLogin}
        style={{
          marginTop: "0.6rem",
          padding: "0.55rem 0.9rem",
          borderRadius: "0.7rem",
          border: "1px solid #d1d5db",
          background: "#ffffff",
          color: "#111827",
          fontSize: "0.95rem",
          fontWeight: 500,
          cursor: "pointer",
          width: "100%",
        }}
      >
        Sign in with Google
      </button>

      {message && (
        <p
          className="auth-hint"
          style={{ marginTop: "0.7rem", fontSize: "0.78rem", color: "#e5e7eb" }}
        >
          {message}
        </p>
      )}
    </form>
  );
}

/* shared input style */
const inputStyle = {
  padding: "0.45rem 0.6rem",
  borderRadius: "0.55rem",
  border: "1px solid #4b5563",
  backgroundColor: "#020617",
  color: "#f9fafb",
  fontSize: "0.9rem",
};

/* ============= SIGNUP FORM ============= */

function SignupForm() {
  const [role, setRole] = useState("STUDENT");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [dept, setDept] = useState("");
  const [year, setYear] = useState("3rd Year");
  const [adminCode, setAdminCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const isStudent = role === "STUDENT";

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPwd) {
      setMessage("❌ Passwords do not match");
      return;
    }

    if (role === "ADMIN" && adminCode !== "ADMIN123") {
      setMessage("❌ Invalid admin code");
      return;
    }

    try {
      setMessage("Creating account...");
      const userCred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCred.user;

      await setDoc(doc(db, "users", user.uid), {
        fullName,
        email,
        role,
        rollNo: isStudent ? rollNo : null,
        dept: isStudent ? dept : null,
        year: isStudent ? year : null,
        createdAt: serverTimestamp(),
      });

      localStorage.setItem("userRole", role);
      navigate(role === "ADMIN" ? "/admin" : "/student");

      setMessage(
        `✅ Account created for ${
          role === "STUDENT" ? "Student" : "Admin"
        }: ${user.email}`
      );
    } catch (err) {
      console.error(err);
      setMessage("❌ Error: " + err.message);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSignup}>
      <h2 style={{ margin: 0, fontSize: "1.5rem" }}>Create an account</h2>
      <p
        className="auth-subtitle"
        style={{ margin: "0.3rem 0 1rem", fontSize: "0.85rem", color: "#9ca3af" }}
      >
        Sign up as a Student or Admin to access SEAMS.
      </p>

      <label className="auth-label" style={{ fontSize: "0.8rem" }}>
        Role
      </label>
      <select
        className="auth-input"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        style={inputStyle}
      >
        <option value="STUDENT">Student</option>
        <option value="ADMIN">Admin</option>
      </select>

      <label className="auth-label" style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}>
        Full Name
      </label>
      <input
        type="text"
        className="auth-input"
        placeholder="Enter full name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
        style={inputStyle}
      />

      <label className="auth-label" style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}>
        Email
      </label>
      <input
        type="email"
        className="auth-input"
        placeholder="Enter email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={inputStyle}
      />

      {isStudent && (
        <>
          <label
            className="auth-label"
            style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}
          >
            Roll Number
          </label>
          <input
            type="text"
            className="auth-input"
            placeholder="e.g., 21CSE101"
            value={rollNo}
            onChange={(e) => setRollNo(e.target.value)}
            required
            style={inputStyle}
          />

          <label
            className="auth-label"
            style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}
          >
            Department
          </label>
          <input
            type="text"
            className="auth-input"
            placeholder="e.g., CSE / ECE / ME"
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            required
            style={inputStyle}
          />

          <label
            className="auth-label"
            style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}
          >
            Year
          </label>
          <select
            className="auth-input"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            required
            style={inputStyle}
          >
            <option>1st Year</option>
            <option>2nd Year</option>
            <option>3rd Year</option>
            <option>4th Year</option>
          </select>
        </>
      )}

      {role === "ADMIN" && (
        <>
          <label
            className="auth-label"
            style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}
          >
            Admin Code (for security)
          </label>
          <input
            type="password"
            className="auth-input"
            placeholder="Enter admin registration code"
            value={adminCode}
            onChange={(e) => setAdminCode(e.target.value)}
            required
            style={inputStyle}
          />
        </>
      )}

      <label className="auth-label" style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}>
        Password
      </label>
      <input
        type="password"
        className="auth-input"
        placeholder="Create a password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        style={inputStyle}
      />

      <label className="auth-label" style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}>
        Confirm Password
      </label>
      <input
        type="password"
        className="auth-input"
        placeholder="Re-enter password"
        value={confirmPwd}
        onChange={(e) => setConfirmPwd(e.target.value)}
        required
        style={inputStyle}
      />

      <button
        className="auth-button"
        type="submit"
        style={{
          marginTop: "1rem",
          padding: "0.55rem 0.9rem",
          borderRadius: "0.7rem",
          border: "none",
          background: "linear-gradient(135deg, #7c3aed, #a855f7)",
          color: "#f9fafb",
          fontWeight: 500,
          cursor: "pointer",
          fontSize: "0.95rem",
          width: "100%",
        }}
      >
        Sign Up
      </button>

      {message && (
        <p
          className="auth-hint"
          style={{ marginTop: "0.7rem", fontSize: "0.78rem", color: "#e5e7eb" }}
        >
          {message}
        </p>
      )}
    </form>
  );
}

/* ============= STUDENT DASHBOARD (READ + API) ============= */

function StudentDashboard() {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const [apiItems, setApiItems] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("userRole");
    navigate("/");
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setMsg("User not logged in.");
          setLoading(false);
          return;
        }
        setUserEmail(user.email || "");

        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          setMsg("Profile not found in database.");
          setLoading(false);
          return;
        }
        const data = snap.data();
        if (!data.rollNo) {
          setMsg("Roll number not set for this user.");
          setLoading(false);
          return;
        }
        setRollNo(data.rollNo);

        const q = query(
          collection(db, "achievements"),
          where("rollNo", "==", data.rollNo),
          orderBy("date", "desc")
        );
        const achSnap = await getDocs(q);
        const list = achSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setAchievements(list);
        if (list.length === 0) {
          setMsg("No achievements recorded yet.");
        }
        setLoading(false);
      } catch (err) {
        console.error(err);
        setMsg("Error loading achievements: " + err.message);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const fetchQuotes = async () => {
    try {
      setApiLoading(true);
      setApiError("");

      const res = await fetch(
        "https://api.quotable.io/quotes?tags=success|education&limit=3"
      );
      if (!res.ok) throw new Error("Failed to fetch quotes");

      const data = await res.json();
      setApiItems(data.results || []);
    } catch (err) {
      console.error(err);
      setApiError("Could not load quotes from external API.");
    } finally {
      setApiLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  return (
    <div className="dashboard-page" style={pageBgStyle}>
      <header
        className="dashboard-nav"
        style={{
          padding: "0.9rem 2.4rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background:
            "linear-gradient(to right, rgba(15,23,42,0.98), rgba(30,64,175,0.95))",
          boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
        }}
      >
        <span
          className="dashboard-title"
          style={{ fontWeight: 600, letterSpacing: "0.08em" }}
        >
          SEAMS • Student Dashboard
        </span>
        <div className="dashboard-right" style={{ display: "flex", gap: "0.8rem" }}>
          <span
            className="dashboard-user"
            style={{ fontSize: "0.85rem", color: "#e5e7eb" }}
          >
            {userEmail} {rollNo ? `• ${rollNo}` : ""}
          </span>
          <button
            className="small-btn"
            onClick={handleLogout}
            style={{
              padding: "0.35rem 0.9rem",
              borderRadius: "999px",
              border: "none",
              background: "#f97316",
              color: "#111827",
              fontSize: "0.8rem",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main
        className="dashboard-main"
        style={{ padding: "1.6rem 2.4rem", color: "#e5e7eb" }}
      >
        <h2>My Achievements</h2>
        <p className="auth-subtitle" style={{ color: "#9ca3af", fontSize: "0.9rem" }}>
          View your recorded extracurricular participation and awards.
        </p>

        {loading && <p className="auth-hint">Loading achievements...</p>}
        {!loading && msg && <p className="auth-hint">{msg}</p>}

        {!loading && achievements.length > 0 && (
          <div className="table-wrapper" style={{ marginTop: "0.75rem" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.9rem",
              }}
            >
              <thead>
                <tr style={{ background: "rgba(15,23,42,0.9)" }}>
                  <th style={thStyle}>#</th>
                  <th style={thStyle}>Activity</th>
                  <th style={thStyle}>Type</th>
                  <th style={thStyle}>Result</th>
                  <th style={thStyle}>Date</th>
                </tr>
              </thead>
              <tbody>
                {achievements.map((a, index) => (
                  <tr
                    key={a.id}
                    style={{
                      background:
                        index % 2 === 0
                          ? "rgba(15,23,42,0.9)"
                          : "rgba(15,23,42,0.8)",
                    }}
                  >
                    <td style={tdStyle}>{index + 1}</td>
                    <td style={tdStyle}>{a.activity}</td>
                    <td style={tdStyle}>{a.type || "-"}</td>
                    <td style={tdStyle}>{a.result}</td>
                    <td style={tdStyle}>{a.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Quotes API section */}
        <section className="card" style={{ marginTop: "1.4rem" }}>
          <div
            className="card-header"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "0.6rem 0.8rem",
              background: "rgba(15,23,42,0.9)",
              borderRadius: "0.75rem 0.75rem 0 0",
              border: "1px solid rgba(148,163,184,0.4)",
            }}
          >
            <strong>Motivational Quotes (External API)</strong>
            <button
              type="button"
              className="small-btn"
              onClick={fetchQuotes}
              disabled={apiLoading}
              style={{
                padding: "0.3rem 0.75rem",
                borderRadius: "999px",
                border: "none",
                background: "#22c55e",
                color: "#022c22",
                fontSize: "0.78rem",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {apiLoading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div
            className="card-body"
            style={{
              padding: "0.75rem 0.9rem 0.9rem",
              borderRadius: "0 0 0.75rem 0.75rem",
              background: "rgba(15,23,42,0.9)",
              border: "1px solid rgba(148,163,184,0.4)",
              borderTop: "none",
            }}
          >
            {apiLoading && (
              <p className="auth-hint">Loading quotes from API...</p>
            )}
            {apiError && <p className="auth-hint">{apiError}</p>}

            {!apiLoading && !apiError && apiItems.length > 0 && (
              <ul style={{ listStyle: "none", paddingLeft: 0, margin: 0 }}>
                {apiItems.map((q) => (
                  <li
                    key={q._id}
                    style={{
                      marginBottom: "0.75rem",
                      padding: "0.6rem 0.8rem",
                      borderRadius: "0.75rem",
                      background: "rgba(15,23,42,1)",
                      border: "1px solid #1f2937",
                    }}
                  >
                    <div style={{ fontSize: "0.9rem" }}>"{q.content}"</div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        marginTop: "0.3rem",
                        textAlign: "right",
                        color: "#9ca3af",
                      }}
                    >
                      – {q.author}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {!apiLoading && !apiError && apiItems.length === 0 && (
              <p className="auth-hint">No quotes available right now.</p>
            )}

            <p
              className="auth-hint"
              style={{ marginTop: "0.6rem", fontSize: "0.75rem" }}
            >
              <em>
                (Data fetched live from an external REST API using{" "}
                <code>fetch()</code>. You can mention this as API integration in
                your project.)
              </em>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

const thStyle = {
  padding: "0.45rem 0.6rem",
  textAlign: "left",
  fontSize: "0.82rem",
  borderBottom: "1px solid rgba(55,65,81,0.9)",
};

const tdStyle = {
  padding: "0.4rem 0.6rem",
  fontSize: "0.82rem",
  borderBottom: "1px solid rgba(31,41,55,0.9)",
};

/* ============= ADMIN DASHBOARD (CRUD) ============= */

function AdminDashboard() {
  const navigate = useNavigate();
  const [userEmail] = useState(auth.currentUser?.email || "");

  const [form, setForm] = useState({
    rollNo: "",
    studentName: "",
    activity: "",
    type: "Sports",
    result: "Participation",
    date: "",
  });

  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("userRole");
    navigate("/");
  };

  // subscribe to Firestore
  useEffect(() => {
    const q = query(collection(db, "achievements"), orderBy("date", "desc"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setAchievements(list);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setMessage("Error loading achievements: " + err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // 🔹 UPDATED handleSave: confirm only when updating
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    if (!form.rollNo || !form.studentName || !form.activity || !form.date) {
      setMessage("❌ Please fill all required fields.");
      setSaving(false);
      return;
    }

    try {
      if (editingId) {
        const ok = window.confirm("Edit this achievement?");
        if (!ok) {
          setSaving(false);
          return;
        }

        await updateDoc(doc(db, "achievements", editingId), {
          ...form,
        });
        setMessage("✅ Achievement updated.");
      } else {
        await addDoc(collection(db, "achievements"), {
          ...form,
          createdAt: serverTimestamp(),
        });
        setMessage("✅ Achievement added.");
      }

      setForm({
        rollNo: "",
        studentName: "",
        activity: "",
        type: "Sports",
        result: "Participation",
        date: "",
      });
      setEditingId(null);
    } catch (err) {
      console.error(err);
      setMessage("❌ Error saving achievement: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // 🔹 UPDATED handleEdit: just load data into form (no confirm)
  const handleEdit = (a) => {
    setForm({
      rollNo: a.rollNo || "",
      studentName: a.studentName || "",
      activity: a.activity || "",
      type: a.type || "Sports",
      result: a.result || "Participation",
      date: a.date || "",
    });
    setEditingId(a.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this achievement?");
    if (!ok) return;
    try {
      await deleteDoc(doc(db, "achievements", id));
    } catch (err) {
      console.error(err);
      setMessage("❌ Error deleting: " + err.message);
    }
  };

  return (
    <div className="dashboard-page" style={pageBgStyle}>
      <header
        className="dashboard-nav"
        style={{
          padding: "0.9rem 2.4rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background:
            "linear-gradient(to right, rgba(15,23,42,0.98), rgba(180,83,9,0.95))",
          boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
        }}
      >
        <span
          className="dashboard-title"
          style={{ fontWeight: 600, letterSpacing: "0.08em" }}
        >
          SEAMS • Admin Dashboard
        </span>
        <div className="dashboard-right" style={{ display: "flex", gap: "0.8rem" }}>
          <span
            className="dashboard-user"
            style={{ fontSize: "0.85rem", color: "#e5e7eb" }}
          >
            {userEmail}
          </span>
          <button
            className="small-btn"
            onClick={handleLogout}
            style={{
              padding: "0.35rem 0.9rem",
              borderRadius: "999px",
              border: "none",
              background: "#f97316",
              color: "#111827",
              fontSize: "0.8rem",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main
        className="dashboard-main"
        style={{ padding: "1.6rem 2.4rem", color: "#e5e7eb" }}
      >
        <h2>Record & Manage Achievements</h2>
        <p className="auth-subtitle" style={{ color: "#9ca3af", fontSize: "0.9rem" }}>
          Admin can record extracurricular achievements and manage them using
          full CRUD operations.
        </p>

        <section className="card" style={{ marginTop: "0.75rem" }}>
          <div
            className="card-header"
            style={{
              padding: "0.6rem 0.8rem",
              background: "rgba(15,23,42,0.95)",
              borderRadius: "0.75rem 0.75rem 0 0",
              border: "1px solid rgba(148,163,184,0.4)",
            }}
          >
            <strong>
              {editingId ? "Edit Achievement" : "Add Achievement"} (Connected to
              Firestore)
            </strong>
          </div>
          <div
            className="card-body"
            style={{
              padding: "0.75rem 0.9rem 0.9rem",
              borderRadius: "0 0 0.75rem 0.75rem",
              background: "rgba(15,23,42,0.95)",
              border: "1px solid rgba(148,163,184,0.4)",
              borderTop: "none",
            }}
          >
            <form className="form-grid" onSubmit={handleSave}>
              <div className="form-group" style={formGroupStyle}>
                <label>Student Roll No</label>
                <input
                  type="text"
                  placeholder="21CSE101"
                  value={form.rollNo}
                  onChange={(e) => handleChange("rollNo", e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div className="form-group" style={formGroupStyle}>
                <label>Student Name</label>
                <input
                  type="text"
                  placeholder="Rahul Sharma"
                  value={form.studentName}
                  onChange={(e) =>
                    handleChange("studentName", e.target.value)
                  }
                  style={inputStyle}
                />
              </div>
              <div className="form-group" style={formGroupStyle}>
                <label>Activity</label>
                <input
                  type="text"
                  placeholder="Intercollege Cricket Tournament"
                  value={form.activity}
                  onChange={(e) => handleChange("activity", e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div className="form-group" style={formGroupStyle}>
                <label>Activity Type</label>
                <select
                  value={form.type}
                  onChange={(e) => handleChange("type", e.target.value)}
                  style={inputStyle}
                >
                  <option>Sports</option>
                  <option>Technical</option>
                  <option>Cultural</option>
                  <option>Social Service</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="form-group" style={formGroupStyle}>
                <label>Result</label>
                <select
                  value={form.result}
                  onChange={(e) => handleChange("result", e.target.value)}
                  style={inputStyle}
                >
                  <option>Participation</option>
                  <option>Winner</option>
                  <option>Runner-up</option>
                  <option>Special Award</option>
                </select>
              </div>
              <div className="form-group" style={formGroupStyle}>
                <label>Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => handleChange("date", e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div
                className="form-group full-width align-end"
                style={{
                  gridColumn: "1 / -1",
                  marginTop: "0.6rem",
                  textAlign: "right",
                }}
              >
                <button
                  className="auth-button"
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "0.55rem 1.2rem",
                    borderRadius: "0.7rem",
                    border: "none",
                    background:
                      "linear-gradient(135deg, #22c55e, #16a34a)",
                    color: "#052e16",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontSize: "0.9rem",
                  }}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Achievement"
                    : "Save Achievement"}
                </button>
              </div>
            </form>
            {message && (
              <p
                className="auth-hint"
                style={{ marginTop: "0.7rem", fontSize: "0.78rem" }}
              >
                {message}
              </p>
            )}
          </div>
        </section>

        <section className="card" style={{ marginTop: "1rem" }}>
          <div
            className="card-header"
            style={{
              padding: "0.6rem 0.8rem",
              background: "rgba(15,23,42,0.95)",
              borderRadius: "0.75rem 0.75rem 0 0",
              border: "1px solid rgba(148,163,184,0.4)",
            }}
          >
            <strong>All Recorded Achievements</strong>
          </div>
          <div
            className="card-body"
            style={{
              padding: "0.75rem 0.9rem 0.9rem",
              borderRadius: "0 0 0.75rem 0.75rem",
              background: "rgba(15,23,42,0.95)",
              border: "1px solid rgba(148,163,184,0.4)",
              borderTop: "none",
            }}
          >
            {loading && <p className="auth-hint">Loading achievements...</p>}
            {!loading && achievements.length === 0 && (
              <p className="auth-hint">No achievements recorded yet.</p>
            )}

            {!loading && achievements.length > 0 && (
              <div className="table-wrapper">
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "0.9rem",
                  }}
                >
                  <thead>
                    <tr style={{ background: "rgba(15,23,42,0.95)" }}>
                      <th style={thStyle}>#</th>
                      <th style={thStyle}>Student</th>
                      <th style={thStyle}>Roll No</th>
                      <th style={thStyle}>Activity</th>
                      <th style={thStyle}>Type</th>
                      <th style={thStyle}>Result</th>
                      <th style={thStyle}>Date</th>
                      <th style={thStyle}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {achievements.map((a, index) => (
                      <tr
                        key={a.id}
                        style={{
                          background:
                            index % 2 === 0
                              ? "rgba(15,23,42,0.95)"
                              : "rgba(15,23,42,0.9)",
                        }}
                      >
                        <td style={tdStyle}>{index + 1}</td>
                        <td style={tdStyle}>{a.studentName}</td>
                        <td style={tdStyle}>{a.rollNo}</td>
                        <td style={tdStyle}>{a.activity}</td>
                        <td style={tdStyle}>{a.type}</td>
                        <td style={tdStyle}>{a.result}</td>
                        <td style={tdStyle}>{a.date}</td>
                        <td style={tdStyle}>
                          <div style={{ display: "flex", gap: "0.35rem" }}>
                            <button
                              type="button"
                              className="small-btn"
                              onClick={() => handleEdit(a)}
                              style={{
                                padding: "0.3rem 0.7rem",
                                borderRadius: "999px",
                                border: "none",
                                background:
                                  "linear-gradient(135deg, #60a5fa, #3b82f6)",
                                color: "#0b1120",
                                fontSize: "0.78rem",
                                cursor: "pointer",
                                fontWeight: 600,
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="small-btn"
                              onClick={() => handleDelete(a.id)}
                              style={{
                                padding: "0.3rem 0.7rem",
                                borderRadius: "999px",
                                border: "none",
                                background:
                                  "linear-gradient(135deg, #f97373, #ef4444)",
                                color: "#111827",
                                fontSize: "0.78rem",
                                cursor: "pointer",
                                fontWeight: 600,
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

const formGroupStyle = {
  marginBottom: "0.6rem",
};

export default App;
