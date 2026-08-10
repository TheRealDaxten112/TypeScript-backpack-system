import { BackpackItemData } from "./BackpackTypes";

/**
 * check if the two given items are the same.
 */
export const dontSave: boolean = false;

export function backpackItemsMatch(
	item1: BackpackItemData | null | undefined,
	item2: BackpackItemData | null | undefined,
): boolean {
	if (!item1 || !item2) return false;

	return item1.id === item2.id && item1.type === item2.type;
}
