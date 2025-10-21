export interface Telegraph{
    saveTime: string;
    vesselID: number;
    no: number;
    order: number|null;
    orderSub: number|null;
    orderLoc: string|null;
    answer:number|null;
    answerSub:number|null;
    answerLoc:string|null;
}