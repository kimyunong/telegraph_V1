import { useEffect, useRef } from "react";
import c3, { ChartAPI } from "c3";
import "c3/c3.css";
import "../assets/telegraphChart-dark.css";
import "../assets/telegraphChart-light.css";
import { Telegraph } from "../types/telegraph";

interface Props {
    data: Telegraph[];
}

export default function TelegraphChart({ data }: Props) {
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const chartRef = useRef<HTMLDivElement | null>(null);
    const chartInstance = useRef<ChartAPI | null>(null);

    const lastTsRef = useRef<number | null>(null);
    const pointCountRef = useRef(0);
    const flowTimer = useRef<number | null>(null);

    const MAX_POINT = 300; // 화면 유지 포인트 수
    const toTs = (iso: string) => new Date(iso).getTime();

    // 초기 생성
    useEffect(() => {
        if (!chartRef.current || chartInstance.current) return;

        const initialHeight = wrapRef.current?.clientHeight ?? 320;

        chartInstance.current = c3.generate({
            bindto: chartRef.current,
            size: { height: initialHeight },
            data: {
                x: "x",
                columns: [["x"], ["order"]],
                type: "line",
            },
            transition: { duration: 80 },
            point: {
                show: true,
                r:1,
                focus: { expand: { enabled: true, r: 4 } },
            },
            interaction: { enabled: true },
            tooltip: { grouped: false },
            axis: {
                x: { type: "timeseries", tick: { format: "%H:%M:%S" } },
                y: { label: "Order", min: -1, max: 16 },
            },
        });
    }, []);

    // 리사이즈 (rAF로 병합)
    useEffect(() => {
        if (!wrapRef.current) return;
        let raf = 0;
        const ro = new ResizeObserver(([entry]) => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const { width, height } = entry.contentRect;
                const h = Math.max(180, Math.floor(height));
                // c3 v0.7.x의 resize는 size 객체 사용
                chartInstance.current?.resize({ width, height: h } as { width?: number; height?: number });
            });
        });
        ro.observe(wrapRef.current);
        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
        };
    }, []);

    // 초기 로드 (한 번만)
    useEffect(() => {
        if (!chartInstance.current || data.length === 0 || lastTsRef.current !== null) return;

        const sorted = [...data].sort((a, b) => toTs(a.saveTime) - toTs(b.saveTime));
        const xs: (string | number | Date)[] = ["x"];
        const ys: (string | number | null)[] = ["order"];

        sorted.forEach((d, i) => {
            const ts = toTs(d.saveTime) + i;
            xs.push(new Date(ts));
            ys.push(d.order == null ? null : d.order);
        });

        chartInstance.current.load({ columns: [xs, ys] });
        const lastDrawnTs = toTs(sorted[sorted.length - 1].saveTime) + (sorted.length - 1);
        lastTsRef.current = lastDrawnTs;
        pointCountRef.current = sorted.length;
    }, [data]);

    // 증분 반영 (간단 스로틀)
    useEffect(() => {
        if (!chartInstance.current || data.length === 0 || lastTsRef.current == null) return;

        const newPoints = data
            .filter((d) => toTs(d.saveTime) > lastTsRef.current!)
            .sort((a, b) => toTs(a.saveTime) - toTs(b.saveTime));

        if (newPoints.length === 0) return;

        const run = () => {
            const xs: (string | number | Date)[] = ["x"];
            const ys: (string | number | null)[] = ["order"];

            newPoints.forEach((d, i) => {
                const ts = toTs(d.saveTime) + i;
                xs.push(new Date(ts));
                ys.push(d.order == null ? null : d.order);
                lastTsRef.current = ts;
            });

            const addCount = newPoints.length;
            const overflow = Math.max(0, pointCountRef.current + addCount - MAX_POINT);

            chartInstance.current!.flow({
                columns: [xs, ys],
                length: overflow,
                duration: 80,
            });

            pointCountRef.current = pointCountRef.current + addCount - overflow;
            flowTimer.current = null;
        };

        if (flowTimer.current == null) {
            flowTimer.current = window.setTimeout(run, 70);
        }
    }, [data]);

    // 클린업
    useEffect(() => {
        return () => {
            if (flowTimer.current != null) window.clearTimeout(flowTimer.current);
            if (chartInstance.current) {
                try {
                    chartInstance.current.destroy();
                } catch {
                    // ignore
                }
                chartInstance.current = null;
            }
        };
    }, []);

    return (
        <div ref={wrapRef} className="h-full w-full overflow-hidden">
            <div ref={chartRef} className="h-full w-full" />
        </div>
    );
}