import React from "react";
import { createRoot } from "react-dom/client";  // New import for React 18+
import App from "./App.jsx";

const rootElement = document.getElementById("root");
const root = createRoot(rootElement);
root.render(<App />);
