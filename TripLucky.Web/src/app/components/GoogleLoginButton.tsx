import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useLocation, useNavigate } from "react-router";
import apiClient from "../../api/client";
import { useAuth } from "../context/AuthContext";

interface GoogleAuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: string;
}

export function GoogleLoginButton() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  const redirectState = (location.state as any) || null;

  if (!googleClientId) return null;

  const onSuccess = async (credentialResponse: CredentialResponse) => {
    const idToken = credentialResponse.credential;
    if (!idToken) return;

    const res = await apiClient.post<GoogleAuthResponse>("/auth/google-login", {
      idToken,
    });

    login(res.data.token, {
      id: "google",
      email: res.data.email,
      fullName: res.data.fullName,
      role: res.data.role,
    });

    if (redirectState?.from === "/checkout" && redirectState?.checkoutState) {
      navigate("/checkout", { state: redirectState.checkoutState });
    } else {
      navigate("/");
    }
  };

  return (
    <div className="mt-4">
      <GoogleLogin
        onSuccess={onSuccess}
        onError={() => {
          // keep silent; page already shows error area for email/password
        }}
        useOneTap
      />
    </div>
  );
}
