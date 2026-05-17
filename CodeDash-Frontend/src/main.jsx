import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { AuthProvider } from "./contexts/AuthContext";
import { CosmeticsProvider } from "./contexts/CosmeticsContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <CosmeticsProvider>
        <App />
      </CosmeticsProvider>
    </AuthProvider>
  </React.StrictMode>
);