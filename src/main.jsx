
import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import Admin from "./Admin.jsx";
import AdminLogin from "./AdminLogin.jsx";
import "./index.css";

function Root() {
  const [token, setToken] = useState(() =>
    localStorage.getItem("adminToken")
  );

  const currentPath = window.location.pathname;

  const handleLogin = (newToken) => {
    localStorage.setItem("adminToken", newToken);
    setToken(newToken);
  };

  if (currentPath === "/admin") {
    return token ? (
      <Admin />
    ) : (
      <AdminLogin onLogin={handleLogin} />
    );
  }

  return <App />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
