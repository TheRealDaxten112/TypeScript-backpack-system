import { Service } from "@flamework/core";
import {
	BackpackItemServerDefinition,
	BackpackItemClientDefinition,
	BackpackItemDefinition,
} from "./BackpackTypes";

@Service()
export class BackpackRegistry<T extends BackpackItemDefinition> {
	private items = new Map<string, T>();

	register(item: T) {
		print("Item Registered", item);
		assert(!this.items.has(item.type), `${item.type} already exists`);

		this.items.set(item.type, item);
	}

	getItem(itemType: string) {
		return this.items.get(itemType);
	}

	getAllItems() {
		return this.items;
	}
}
