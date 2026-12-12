import type { ElementHandle } from "../../core/index.js";
import type { ComponentHandle } from "../contract.js";
export interface TabItem {
    id: string;
    label: string;
    disabled?: boolean;
}
export interface TabsProps {
    label: string;
    selected: string;
    onChange: ((id: string) => void) | null;
}
export interface TabsHandle extends ComponentHandle<TabsProps, HTMLDivElement> {
    getContent(id: string): ElementHandle<HTMLDivElement>;
}
export declare function createTabs(items: readonly TabItem[], options?: Partial<TabsProps>, ownerDocument?: Document): TabsHandle;
