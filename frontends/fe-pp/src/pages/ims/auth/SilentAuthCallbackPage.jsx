import { useEffect } from "react";

/** Hidden iframe target after silent SSO (prompt=none). Not shown to users. */
export default function SilentAuthCallbackPage() {
  useEffect(() => {
    const fail = new URLSearchParams(window.location.search).get("fail");
    const type = fail ? "ims-silent-fail" : "ims-silent-ok";
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type }, window.location.origin);
      return;
    }
    window.location.replace(`${window.location.origin}/`);
  }, []);
  return null;
}
