import { useEffect, useState } from "react";
import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { API_BASE_URL } from "../configs/commonConfig";
import { Telegraph } from "../types/telegraph";
import { isInvalidOrder } from "../utils/utilTelegraph";

export function useTelegraphStomp() {
    const [data, setData] = useState<Telegraph[]>([]);
    const [connected, setConnected] = useState(false);

    const MAX_BUFFER = 600;

    useEffect(() => {
        const client = new Client({
            reconnectDelay: 2000,
            heartbeatIncoming: 10000,
            heartbeatOutgoing: 10000,
            debug: () => {}, // 콘솔 노이즈 제거
            webSocketFactory: () => new SockJS(`${API_BASE_URL}/ws`),
        });

        client.onConnect = () => {
            setConnected(true);
            client.subscribe("/topic/telegraph", (msg: IMessage) => {
                const payload: Telegraph[] = JSON.parse(msg.body);
                const cleaned = payload.map((t) => ({
                    ...t,
                    order: isInvalidOrder(t.order) ? null : t.order,
                }));
                setData((prev) => {
                    const merged = prev.length ? [...prev, ...cleaned] : cleaned;
                    return merged.slice(-MAX_BUFFER);
                });
            });
        };

        client.onDisconnect = () => setConnected(false);
        client.onStompError = () => setConnected(false);
        client.activate();

        return () => {
            void client.deactivate();
        };
    }, []);

    return { data, connected };
}