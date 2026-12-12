import type { ComponentHandle } from "../contract.js";
export interface ScrollAreaProps {
    horizontal: boolean;
    vertical: boolean;
    label: string;
}
export type ScrollAreaHandle = ComponentHandle<ScrollAreaProps, HTMLDivElement>;
export declare function createScrollArea(options?: Partial<ScrollAreaProps>, ownerDocument?: Document): ScrollAreaHandle;
