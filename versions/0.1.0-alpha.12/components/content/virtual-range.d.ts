export interface VirtualRange {
    readonly start: number;
    readonly end: number;
}
export declare function visibleRows(count: number, height: number, gap: number, viewport: number, offset: number, overscan: number): VirtualRange;
