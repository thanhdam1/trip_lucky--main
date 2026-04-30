import { RouterProvider } from "react-router";
import { router } from "./routes";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/AuthContext";
import { useSignalR } from "./hooks/useSignalR";
import { Toaster } from "sonner";

function AppShell() {
  const { token } = useAuth();
  useSignalR(token);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
