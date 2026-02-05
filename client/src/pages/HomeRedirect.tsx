import { useEffect } from "react";

export default function HomeRedirect() {
  useEffect(() => {
    window.location.replace("/generate");
  }, []);

  return null;
}
