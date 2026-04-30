import { useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";
import { toast } from "sonner";
import apiClient from "../../api/client";

export function useSignalR(token: string | null) {
  const connectionRef = useRef<signalR.HubConnection | null>(null);

  useEffect(() => {
    let cancelled = false;

    const stopExisting = async () => {
      const existing = connectionRef.current;
      connectionRef.current = null;

      if (existing) {
        existing.off("ReceiveNotification");
        try {
          await existing.stop();
        } catch {
          // ignore
        }
      }
    };

    const start = async () => {
      await stopExisting();

      if (!token) return;

      const apiBaseUrl = (apiClient.defaults.baseURL || "").replace(/\/?api\/?$/, "");
      const hubUrl = `${apiBaseUrl}/hubs/notification`;

      const connection = new signalR.HubConnectionBuilder()
        .withUrl(hubUrl, {
          accessTokenFactory: () => token,
        })
        .withAutomaticReconnect()
        .build();

      connection.on("ReceiveNotification", (message: string) => {
        toast(message);
      });

      try {
        await connection.start();
      } catch {
        // connection errors are non-fatal for the app
      }

      if (cancelled) {
        try {
          await connection.stop();
        } catch {
          // ignore
        }
        return;
      }

      connectionRef.current = connection;
    };

    start();

    return () => {
      cancelled = true;
      void stopExisting();
    };
  }, [token]);
}
