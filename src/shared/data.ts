import { DataOptions } from "systems/DataSystem/shared/DataTypes";
import {
	BackpackHotbarSlot,
	BackpackItemData,
} from "systems/BackpackSystem/shared";

const template = {
	cash: 100,
	Hotbar: {} as Record<BackpackHotbarSlot, BackpackItemData | undefined>,
	Tools: {
		// "axe": "",
		bat: "",
		crow: "",
		add: "",
		remove: "",
	} as Record<string, string>,
	Plants: {
		Corn: "",
		Apple: "",
	} as Record<string, string>,
};

const options: DataOptions<typeof template> = {
	template: template,
	// resetData: true,
};

export = options;
