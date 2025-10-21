import { useEffect, useRef, useState, useCallback } from "react";
import {
    GridStack,
    type GridItemHTMLElement,
    type GridStackNode,
    type GridStackWidget,
} from "gridstack";
import "gridstack/dist/gridstack.min.css";
import "../assets/dashboard-buttons.css";
import { createRoot, type Root } from "react-dom/client";

import TelegraphDial from "./TelegraphDial";
import TelegraphChart from "./TelegraphChart";

import { Telegraph } from "../types/telegraph";
import type { WidgetModel, WidgetType } from "../types/widgetType";
import { loadWidgets, saveWidgets } from "../utils/widgetStorage";

interface DashboardProps {
    data: Telegraph[];
    latestOrder: number | null;
}

const GRID_OPTIONS = {
    column: 12,
    cellHeight: 80,
    float: true,
    margin: 6,
    disableOneColumnMode: false,
};

const CHART_MAX = 300;

export default function Dashboard({ data, latestOrder }: DashboardProps) {
    const gridContainerRef = useRef<HTMLDivElement | null>(null);
    const gridRef = useRef<GridStack | null>(null);

    // 위젯별 React root 재사용
    const rootsRef = useRef<Map<string, Root>>(new Map());

    const [widgets, setWidgets] = useState<WidgetModel[]>(() => {
        const stored = loadWidgets();
        return stored.length
            ? stored
            : [
                { id: "w-dial", type: "dial", title: "Telegraph Dial", x: 0, y: 0, w: 6, h: 4 },
                { id: "w-chart", type: "chart", title: "Telegraph Chart", x: 6, y: 0, w: 6, h: 4 },
            ];
    });

    // GridStack init (한 번만)
    useEffect(() => {
        if (!gridContainerRef.current || gridRef.current) return;
        const grid = GridStack.init(GRID_OPTIONS, gridContainerRef.current);
        gridRef.current = grid;

        const gsWidgets: GridStackWidget[] = widgets.map((w) => ({
            id: w.id,
            x: w.x,
            y: w.y,
            w: w.w,
            h: w.h,
            content: '<div class="grid-stack-item-content"></div>',
        }));
        grid.load(gsWidgets);

        const onChange = (_: Event, items?: GridStackNode[]) => {
            if (!items?.length) return;
            setWidgets((prev) => {
                const map = new Map(prev.map((p) => [p.id, { ...p }]));
                for (const it of items) {
                    const id = String(it.id ?? "");
                    if (!id || !map.has(id)) continue;
                    const m = map.get(id)!;
                    if (typeof it.x === "number") m.x = it.x;
                    if (typeof it.y === "number") m.y = it.y;
                    if (typeof it.w === "number") m.w = it.w;
                    if (typeof it.h === "number") m.h = it.h;
                }
                const next = Array.from(map.values());
                saveWidgets(next);
                return next;
            });
        };

        grid.on("change", onChange);

        return () => {
            grid.off("change");
            grid.destroy(false);
            gridRef.current = null;
        };
    }, []);

    // 위젯 내용 렌더 (Root 재사용 + grid API로 안전 조회)
    useEffect(() => {
        const grid = gridRef.current;
        if (!grid) return;

        widgets.forEach((w) => {
            const n = grid.engine.nodes.find((n) => String(n.id) === w.id);
            const el = (n?.el ?? null) as GridItemHTMLElement | null;
            if (!el) return;
            const content = el.querySelector<HTMLDivElement>(".grid-stack-item-content");
            if (!content) return;

            let root = rootsRef.current.get(w.id);
            if (!root) {
                content.replaceChildren();
                const mount = document.createElement("div");
                content.appendChild(mount);
                root = createRoot(mount);
                rootsRef.current.set(w.id, root);
            }

            root.render(
                <WidgetChrome onRemove={() => removeWidget(w.id)}>
                    {renderWidgetBody(w)}
                </WidgetChrome>
            );
        });
    }, [widgets, data, latestOrder]);

    const renderWidgetBody = (w: WidgetModel) => {
        switch (w.type) {
            case "dial":
                return <TelegraphDial order={latestOrder ?? undefined} />;
            case "chart":
                return <TelegraphChart data={data.slice(-CHART_MAX)} />;
            default:
                return null;
        }
    };

    function WidgetChrome({
                              onRemove,
                              children,
                          }: {
        title?: string;
        onRemove?: () => void;
        children?: React.ReactNode;
    }) {
        return (
            <div className="h-full w-full flex flex-col overflow-hidden">
                <div className="flex items-center justify-end px-2 py-1 border-b flex-shrink-0">
                    <button onClick={onRemove} className="btn btn-ghost" title="삭제">
                        <span className="i">✖</span>
                    </button>
                </div>
                <div className="flex-1 overflow-hidden">
                    <div className="h-full w-full relative">{children}</div>
                </div>
            </div>
        );
    }

    const addWidget = (type: WidgetType) => {
        const id = crypto.randomUUID();
        const meta: WidgetModel = {
            id,
            type,
            title: type.toUpperCase() + " " + id.slice(0, 4),
            x: 0,
            y: 0,
            w: type === "note" ? 4 : 6,
            h: type === "note" ? 2 : 4,
        };

        setWidgets((prev) => {
            const next = [...prev, meta];
            saveWidgets(next);
            return next;
        });

        const grid = gridRef.current;
        if (!grid) return;

        grid.addWidget({
            id: meta.id,
            x: meta.x,
            y: meta.y,
            w: meta.w,
            h: meta.h,
            content: '<div class="grid-stack-item-content"></div>',
        });
    };

    const removeWidget = useCallback((id: string) => {
        // React root 언마운트
        const root = rootsRef.current.get(id);
        if (root) {
            root.unmount();
            rootsRef.current.delete(id);
        }

        const grid = gridRef.current;
        if (grid) {
            const node = grid.engine.nodes.find((n) => String(n.id) === id);
            if (node?.el) grid.removeWidget(node.el as GridItemHTMLElement, true);
        }

        setWidgets((prev) => {
            const next = prev.filter((w) => w.id !== id);
            saveWidgets(next);
            return next;
        });
    }, []);

    const clearAll = () => {
        rootsRef.current.forEach((r) => r.unmount());
        rootsRef.current.clear();
        gridRef.current?.removeAll();
        setWidgets([]);
        saveWidgets([]);
    };

    // 언마운트 시 전체 정리
    useEffect(() => {
        return () => {
            rootsRef.current.forEach((r) => r.unmount());
            rootsRef.current.clear();
        };
    }, []);

    return (
        <div className="space-y-3">
            <div className="toolbar">
                <button className="btn btn-ghost" onClick={() => addWidget("dial")}>
                    <span className="i">🧭</span> 다이얼 ++
                </button>
                <button className="btn btn-ghost" onClick={() => addWidget("chart")}>
                    <span className="i">📈</span> 차트 ++
                </button>
                <div className="toolbar-sep" />
                <button className="btn btn-danger" onClick={clearAll}>
                    <span className="i">🗑️</span> 삭제 ++
                </button>
            </div>
            <div ref={gridContainerRef} className="grid-stack" />
        </div>
    );
}