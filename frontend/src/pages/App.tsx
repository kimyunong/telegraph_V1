import TelegraphDial from "../components/TelegraphDial";
import TelegraphChart from "../components/TelegraphChart";
import Dashboard from "../components/Dashboard";
import { useTelegraphStomp } from "../hooks/useTelegraphStomp";
import { useState, useEffect, useMemo, useRef } from "react";

export default function App() {
    const { data, connected } = useTelegraphStomp();
    const [isLight, setIsLight] = useState(false);
    const togglingRef = useRef(false);

    // 최신 order 값 (다이얼에 표시)
    const latestOrder = useMemo(
        () => (data.length ? data[data.length - 1].order : null),
        [data]
    );

    // 테마 전환 시 레이아웃 thrash 최소화
    useEffect(() => {
        const body = document.body;
        if (!body) return;
        // 전환 순간 transition 제거
        if (!togglingRef.current) {
            togglingRef.current = true;
            body.classList.add("no-transition");
            requestAnimationFrame(() => {
                body.classList.toggle("light", isLight);
                body.classList.toggle("dark", !isLight);
                body.classList.remove("no-transition");
                togglingRef.current = false;
            });
        } else {
            body.classList.toggle("light", isLight);
            body.classList.toggle("dark", !isLight);
        }
    }, [isLight]);

    const toggleTheme = () => setIsLight((p) => !p);

    return (
        <div style={{ padding: 20 }}>
            <h1>⚓ Engine Telegraph Dashboard</h1>
            <p>Status: {connected ? "🟢 Connected" : "🔴 Disconnected"}</p>

            <h2>Telegraph Dial</h2>
            <TelegraphDial order={latestOrder} isLight={isLight} onToggleTheme={toggleTheme} />

            <h2>Line Chart</h2>
            {/* Chart가 내부에서 flow/버퍼 관리하므로 전체 data 전달 */}
            <TelegraphChart data={data} />

            <h2>Dashboard 위젯</h2>
            <Dashboard data={data} latestOrder={latestOrder} />
        </div>
    );
}