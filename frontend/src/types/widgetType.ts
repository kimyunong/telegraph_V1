export type WidgetType = 'dial'|'chart'|'note';

export interface WidgetModel {
    id: string;
    type: WidgetType;
    title?:string;
    x:number;
    y:number;
    w:number;
    h:number;
}