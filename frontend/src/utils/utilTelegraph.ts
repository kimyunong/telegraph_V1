// order 값 검증 유틸 함수
export function isInvalidOrder(order: number | null): boolean {
    // null 이거나 16 이상이면 잘못된 값
    if (order === null) return true;
    return order >= 16;
}