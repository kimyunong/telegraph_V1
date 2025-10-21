declare module "c3" {
    export interface FlowOptions {
        columns?: (Array<string | number | Date | null>)[]; // null 허용
        json?: Record<string, unknown>[];
        rows?: (Array<string | number | null>)[];
        to?: number | Date;
        length?: number;
        duration?: number;
        done?: () => void;
    }

    export interface PointOptions {
        show?: boolean;
        r?: number;
        focus?: {
            expand?: {
                enabled?: boolean;
                r?: number;
            };
        };
    }

    export interface InteractionOptions {
        enabled?: boolean;
    }

    export interface TooltipOptions {
        grouped?: boolean;
        // 필요하면 format/value/title 등도 추가 가능
    }

    export interface ChartAPI {
        load(config: Record<string, unknown>): void;
        destroy(): void;
        flow(options: FlowOptions): void;
        // c3 v0.7.x 의 resize는 객체 인자 형태
        resize(size?: { width?: number; height?: number }): void;
    }

    export interface ChartConfiguration {
        bindto?: string | HTMLElement;
        data?: Record<string, unknown>;
        axis?: Record<string, unknown>;
        transition?: { duration?: number };
        size?: { width?: number; height?: number };
        point?: PointOptions;
        interaction?: InteractionOptions;
        tooltip?: TooltipOptions;
        [key: string]: unknown;
    }

    export function generate(config: ChartConfiguration): ChartAPI;

    const c3: { generate: typeof generate };
    export default c3;
}