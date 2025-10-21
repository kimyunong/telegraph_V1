import type { WidgetModel } from "../types/widgetType";

const KEY = "dashboard.widgets.v1";

function debounce<F extends (...a: any[]) => void>(fn: F, ms: number) {
    let t: number | undefined;
    return (...args: Parameters<F>) => {
        if (t) window.clearTimeout(t);
        t = window.setTimeout(() => fn(...args), ms);
    };
}

const _save = (widgets: WidgetModel[]) => {
    localStorage.setItem(KEY, JSON.stringify(widgets));
};

export const saveWidgets = debounce(_save, 200);

export function loadWidgets(): WidgetModel[] {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return [];
        // 최소 필드 보정
        return parsed
            .map((w) => ({
                id: String((w as any).id),
                type: (w as any).type,
                title: (w as any).title ?? undefined,
                x: Number((w as any).x ?? 0),
                y: Number((w as any).y ?? 0),
                w: Number((w as any).w ?? 4),
                h: Number((w as any).h ?? 2),
            }))
            .filter((w) => w.id && w.type);
    } catch {
        return [];
    }
}