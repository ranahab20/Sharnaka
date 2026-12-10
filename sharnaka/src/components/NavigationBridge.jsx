import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { registerNavigate } from "../lib/navigation";

// Gives the axios layer access to React Router navigation (session expiry
// redirect to /login). Renders nothing. Mounted once in App.jsx.
function NavigationBridge() {
  const navigate = useNavigate();
  useEffect(() => registerNavigate(navigate), [navigate]);
  return null;
}

export default NavigationBridge;
