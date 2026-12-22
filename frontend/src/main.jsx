import React from "react";
import ReactDOM from "react-dom/client";

import RoutedAppShell from "./RoutedApp.jsx";
import "./style.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RoutedAppShell />
  </React.StrictMode>,
);
