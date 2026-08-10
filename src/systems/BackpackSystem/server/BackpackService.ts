import { Service, OnStart, OnInit } from "@flamework/core";
import { Atom, atom, subscribe } from "@rbxts/charm";
import { observePlayer } from "@rbxts/observers";

import "systems/BackpackSystem/shared/BackpackRegistry";
import { BackpackRegistry } from "systems/BackpackSystem/shared/BackpackRegistry";
import {
	BackpackHotbarSlot,
	BackpackItemData,
	BackpackItemServerDefinition,
} from "../shared";
import { BackpackGlobalEvents } from "../shared/BackpackNetwork";
import { backpackItemsMatch, dontSave } from "../shared/BackpackUtil";
import { DataService } from "systems/DataSystem/server/DataService";

@Service()
export class BackpackService implements OnStart {
	private Events = BackpackGlobalEvents.createServer({});
	private equippedItem = new Map<
		Player,
		Atom<BackpackItemData | undefined>
	>();

	constructor(
		private registry: BackpackRegistry<BackpackItemServerDefinition>,
		private readonly dataService: DataService,
	) {}

	private getOpenSlot(
		player: Player,
		item?: BackpackItemData,
	): string | undefined {
		const hotbar = this.dataService.data(player)?.Hotbar();
		if (!hotbar) return;
		let openSlot;
		let inHotbar: boolean = false;
		for (let i = 1; i <= 9; i++) {
			const id = tostring(i);
			if (hotbar[id]) {
				if (backpackItemsMatch(hotbar[id], item)) {
					inHotbar = true;
				}
				continue;
			}

			if (!openSlot) openSlot = id;
		}

		if (inHotbar) return;

		return openSlot;
	}

	onStart() {
		observePlayer((player) => {
			const equipped = atom<BackpackItemData | undefined>(undefined);
			this.equippedItem.set(player, equipped);

			subscribe(equipped, (value) => {
				this.Events.updateEquipped(player, value);
			});

			type cleanupFunction = () => void;
			const cleanupFunctions: cleanupFunction[] = [];

			for (const [type, info] of this.registry.getAllItems()) {
				cleanupFunctions.push(
					info.observeItems(
						player,
						(id, old) => {
							if (old) return;
							const openSlot = this.getOpenSlot(player, {
								type: type,
								id: id,
							});
							if (openSlot) {
								this.clientMoveItem(
									player,
									{ type: type, id: id },
									openSlot,
								);
							}
						},
						(id) => {
							const item = {
								type: type,
								id: id,
							};

							if (backpackItemsMatch(item, equipped())) {
								this.clientEquip(player, item); //Call to unequip the item
							}

							const hotbar = this.dataService
								.data(player)
								?.Hotbar();
							if (!hotbar) {
								return;
							}

							for (let i = 1; i <= 9; i++) {
								const id = tostring(i);
								if (backpackItemsMatch(hotbar[id], item)) {
									this.dataService
										.data(player)
										?.Hotbar[id](undefined);
								}
								continue;
							}
						},
					),
				);
			}

			return () => {
				this.equippedItem.delete(player);

				for (const cleanup of cleanupFunctions) {
					cleanup();
				}
			};
		});
		this.dataService.addPlayerRemovingCallback((player, data) => {
			for (const [index, value] of pairs(data.Hotbar)) {
				if (this.registry.getItem(value.type)?.noSave) {
					print("Remove item", index, value);
					data.Hotbar[index] = undefined;
				}
			}
		});

		this.Events.equipItem.connect((player, item) =>
			this.clientEquip(player, item),
		);
		this.Events.moveItem.connect((player, item, slot) =>
			this.clientMoveItem(player, item, slot),
		);
		this.Events.activate.connect((player) => {
			const equippedAtom = this.equippedItem.get(player);
			if (!equippedAtom) return;
			const equipped = equippedAtom();
			if (!equipped) return;

			this.activate(player, equipped.type, equipped.id);
		});
	}
	private getItem(
		player: Player,
		item: BackpackItemData,
	): BackpackItemServerDefinition | void {
		if (!this.registry.getItem(item.type)) return;

		const backpackItem = this.registry.getItem(item.type);
		if (!backpackItem?.isAvailable(player, item.id)) return;

		return backpackItem;
	}

	clientEquip(player: Player, item: BackpackItemData) {
		const backpackItem = this.getItem(player, item);
		if (!backpackItem) return;

		const equippedAtom = this.equippedItem.get(player);
		if (!equippedAtom) return;

		const equipped = equippedAtom();
		if (equipped) {
			this.itemEquipped(player, equipped, false);
		}

		if (backpackItemsMatch(equipped, item)) {
			equippedAtom(undefined); //Unequip the item
			return;
		}

		equippedAtom(item);
		this.itemEquipped(player, item, true);
	}

	clientMoveItem(
		player: Player,
		item: BackpackItemData,
		slot: BackpackHotbarSlot | undefined,
	) {
		const backpackItem = this.getItem(player, item);
		if (!backpackItem) return;

		if (dontSave) return;

		const hotbar = this.dataService.data(player)?.Hotbar();
		if (!hotbar) return;
		for (const [index, value] of pairs(hotbar)) {
			//Remove the item from the current slot
			if (!backpackItemsMatch(value, item)) continue;

			this.dataService.data(player)?.Hotbar[index](undefined);
			break;
		}

		if (!slot) return;
		print(slot, item);
		this.dataService.data(player)?.Hotbar[slot](item);
	}

	private activate(player: Player, itemType: string, id: string) {
		this.registry.getItem(itemType)?.activate?.(player, id);
	}

	private itemEquipped(
		player: Player,
		item: BackpackItemData,
		equipped: boolean,
	) {
		this.registry.getItem(item.type)?.equip?.(player, item.id, equipped);
	}
}
