export type BackpackHotbarSlot = string;
export type CleanupFunction = () => void;
export type ObserveItemsCallback = (id: string) => CleanupFunction;

export interface BackpackItemFrameInfo {
	text: string;
	image?: string;
	model?: Model | BasePart;
	observeAmount?(callback: (amount: number) => void): CleanupFunction;
}

export interface BackpackItemData {
	type: string;
	id: string;
}

export interface BackpackItemDefinition {
	type: string;
	serverActivated?: boolean; //if the tool should be triggered on the server
	noSave?: boolean; //if this item type should save to the data store
}

export interface BackpackItemServerDefinition extends BackpackItemDefinition {
	activate?(player: Player, id: string): void;

	equip?(player: Player, id: string, equipped: boolean): void;

	isAvailable(player: Player, id: string): boolean;

	observeItems(
		player: Player,
		added: (id: string, old?: boolean) => void,
		removed: (id: string) => void,
	): CleanupFunction;
}

export interface BackpackItemClientDefinition extends BackpackItemDefinition {
	filter?: {
		text: string;
		image?: string;
	};
	activate?(id: string): void;

	equip?(id: string, equipped: boolean): void;

	isAvailable(id: string): boolean;

	observeItems(
		added: (id: string) => void,
		removed: (id: string) => void,
	): CleanupFunction;

	getFrameInfo(id: string): BackpackItemFrameInfo;
}
