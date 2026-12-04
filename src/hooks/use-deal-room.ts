"use client";
/**
 * hooks/use-deal-room.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Real-time Deal Room WebSocket hook for Vize.
 *
 * Features:
 *   ✦ Secure JWT handshake (token fetched server-side, passed as query param)
 *   ✦ Exponential backoff reconnection (1s → 2s → 4s → 8s → 32s cap)
 *   ✦ Optimistic UI — messages appear instantly with 'sending' status
 *   ✦ Echo reconciliation — replaces temp messages with DB-confirmed records
 *   ✦ Presence tracking (partner online/offline)
 *   ✦ Typing indicator (TYPING_START / TYPING_STOP events)
 *   ✦ Full cleanup on unmount — zero socket leaks
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type MessageStatus = "sending" | "sent" | "error";
export type ConnectionStatus = "connecting" | "online" | "offline";

export interface Message {
  id: string;
  chatRoomId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  status: MessageStatus;
  /** Internal: set only on optimistic (temp) messages before echo */
  _tempId?: string;
}

interface WsInboundPayload {
  type: "message" | "echo" | "presence" | "typing_start" | "typing_stop" | "error";
  id?: string;
  chatRoomId?: string;
  senderId?: string;
  content?: string;
  isRead?: boolean;
  createdAt?: string;
  userId?: string;
  status?: "online" | "offline";
  error?: string;
  /** Matches the _tempId we sent, used for echo reconciliation */
  _tempId?: string;
}

export interface UseDealRoomReturn {
  messages: Message[];
  connectionStatus: ConnectionStatus;
  sendMessage: (content: string) => void;
  partnerTyping: boolean;
  partnerOnline: boolean;
  loadHistory: (history: Message[]) => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const WS_BASE_URL =
  process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000";

const BACKOFF_DELAYS = [1_000, 2_000, 4_000, 8_000, 16_000, 32_000]; // ms
const TYPING_DEBOUNCE_MS = 2_000;

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useDealRoom(roomId: string): UseDealRoomReturn {
  const { data: session, status: sessionStatus } = useSession();

  // ── Core state ──
  const [messages, setMessages] = useState<Message[]>([]);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("offline");
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [partnerOnline, setPartnerOnline] = useState(false);

  // ── Refs (stable across renders, no re-render on change) ──
  const wsRef = useRef<WebSocket | null>(null);
  const tokenRef = useRef<string | null>(null);
  const retryCountRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  // ---------------------------------------------------------------------------
  // Fetch the encoded JWT for WebSocket auth
  // ---------------------------------------------------------------------------
  const fetchToken = useCallback(async (): Promise<string | null> => {
    try {
      const res = await fetch("/api/auth/get-token");
      if (!res.ok) return null;
      const { token } = await res.json();
      return token ?? null;
    } catch {
      return null;
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Core WebSocket connect / reconnect logic
  // ---------------------------------------------------------------------------
  const connect = useCallback(async () => {
    if (!isMountedRef.current) return;

    // Close any existing connection cleanly
    if (wsRef.current) {
      wsRef.current.onclose = null; // prevent triggering reconnect loop
      wsRef.current.close();
    }

    // Fetch token if we don't have one yet
    if (!tokenRef.current) {
      const token = await fetchToken();
      if (!token) {
        setConnectionStatus("offline");
        return;
      }
      tokenRef.current = token;
    }

    setConnectionStatus("connecting");
    const url = `${WS_BASE_URL}/ws/${roomId}?token=${encodeURIComponent(tokenRef.current)}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    // ── onopen ──
    ws.onopen = () => {
      if (!isMountedRef.current) return;
      retryCountRef.current = 0; // reset backoff on successful connection
      setConnectionStatus("online");
    };

    // ── onmessage ──
    ws.onmessage = (event: MessageEvent) => {
      if (!isMountedRef.current) return;
      let payload: WsInboundPayload;
      try {
        payload = JSON.parse(event.data as string);
      } catch {
        return;
      }

      switch (payload.type) {
        case "echo": {
          // Backend confirmed a message we sent — replace the temp optimistic record
          if (!payload._tempId) break;
          setMessages((prev) =>
            prev.map((m) =>
              m._tempId === payload._tempId
                ? {
                    id: payload.id!,
                    chatRoomId: payload.chatRoomId!,
                    senderId: payload.senderId!,
                    content: payload.content!,
                    isRead: payload.isRead ?? false,
                    createdAt: payload.createdAt!,
                    status: "sent",
                  }
                : m,
            ),
          );
          break;
        }

        case "message": {
          // Message from the other participant — append to stream
          setMessages((prev) => [
            ...prev,
            {
              id: payload.id!,
              chatRoomId: payload.chatRoomId!,
              senderId: payload.senderId!,
              content: payload.content!,
              isRead: false,
              createdAt: payload.createdAt!,
              status: "sent",
            },
          ]);
          break;
        }

        case "presence": {
          setPartnerOnline(payload.status === "online");
          break;
        }

        case "typing_start": {
          setPartnerTyping(true);
          // Auto-reset after debounce in case TYPING_STOP is lost
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
          typingTimerRef.current = setTimeout(
            () => setPartnerTyping(false),
            TYPING_DEBOUNCE_MS,
          );
          break;
        }

        case "typing_stop": {
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
          setPartnerTyping(false);
          break;
        }

        case "error": {
          console.error("[useDealRoom] Server error:", payload.error);
          break;
        }
      }
    };

    // ── onerror ──
    ws.onerror = () => {
      if (!isMountedRef.current) return;
      setConnectionStatus("offline");
    };

    // ── onclose — exponential backoff reconnect ──
    ws.onclose = () => {
      if (!isMountedRef.current) return;
      setConnectionStatus("offline");
      setPartnerOnline(false);

      const attempt = retryCountRef.current;
      const delay = BACKOFF_DELAYS[Math.min(attempt, BACKOFF_DELAYS.length - 1)];
      retryCountRef.current += 1;

      retryTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) connect();
      }, delay);
    };
  }, [roomId, fetchToken]);

  // ---------------------------------------------------------------------------
  // Optimistic sendMessage
  // ---------------------------------------------------------------------------
  const sendMessage = useCallback(
    (content: string) => {
      const ws = wsRef.current;
      const userId = (session?.user as any)?.id ?? "unknown";

      if (!content.trim()) return;

      // 1. Generate a temp ID to track this optimistic entry
      const tempId = `temp_${crypto.randomUUID()}`;
      const optimisticMsg: Message = {
        id: tempId,
        chatRoomId: roomId,
        senderId: userId,
        content: content.trim(),
        isRead: false,
        createdAt: new Date().toISOString(),
        status: "sending",
        _tempId: tempId,
      };

      // 2. Instantly append to UI (optimistic)
      setMessages((prev) => [...prev, optimisticMsg]);

      // 3. Send over WebSocket
      if (ws?.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify({ content: content.trim(), _tempId: tempId }));
        } catch {
          // Mark as error so user can retry
          setMessages((prev) =>
            prev.map((m) =>
              m._tempId === tempId ? { ...m, status: "error" } : m,
            ),
          );
        }
      } else {
        // Not connected — mark error immediately
        setMessages((prev) =>
          prev.map((m) =>
            m._tempId === tempId ? { ...m, status: "error" } : m,
          ),
        );
      }
    },
    [roomId, session],
  );

  // ---------------------------------------------------------------------------
  // loadHistory — initialise message feed with existing DB records
  // ---------------------------------------------------------------------------
  const loadHistory = useCallback((history: Message[]) => {
    setMessages(history.map((m) => ({ ...m, status: "sent" })));
  }, []);

  // ---------------------------------------------------------------------------
  // Lifecycle — connect when authenticated, clean up on unmount
  // ---------------------------------------------------------------------------
  useEffect(() => {
    isMountedRef.current = true;

    if (sessionStatus === "authenticated") {
      connect();
    }

    return () => {
      isMountedRef.current = false;

      // Cancel pending reconnect timers
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);

      // Close the WebSocket cleanly — prevents server-side memory leaks
      if (wsRef.current) {
        wsRef.current.onclose = null; // don't trigger reconnect on unmount
        wsRef.current.close(1000, "Component unmounted");
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionStatus, roomId]);

  return {
    messages,
    connectionStatus,
    sendMessage,
    partnerTyping,
    partnerOnline,
    loadHistory,
  };
}
