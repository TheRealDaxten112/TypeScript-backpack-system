import { Networking } from "@flamework/networking";
import { BackpackHotbarSlot, BackpackItemData } from "./BackpackTypes";

interface ClientToServerEvents {
	moveItem(
		item: BackpackItemData,
		slot: BackpackHotbarSlot | undefined,
	): void;
	equipItem(item: BackpackItemData): void;
	activate(): void;
}

interface ServerToClientEvents {
	updateEquipped(equippedItem?: BackpackItemData): void;
}

export const BackpackGlobalEvents = Networking.createEvent<
	ClientToServerEvents,
	ServerToClientEvents
>();
