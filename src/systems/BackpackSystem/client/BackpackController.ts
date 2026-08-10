import { Controller, OnStart } from "@flamework/core";
import { UserInputService } from "services";
import { atom, subscribe } from "@rbxts/charm";
import "systems/BackpackSystem/shared/BackpackRegistry";
import { BackpackRegistry } from "systems/BackpackSystem/shared/BackpackRegistry";
import { BackpackGlobalEvents } from "../shared/BackpackNetwork";
import {
	BackpackHotbarSlot,
	BackpackItemClientDefinition,
	BackpackItemData,
	BackpackItemFrameInfo,
} from "../shared";
import { DataController } from "systems/DataSystem/client/DataController";
import Signal from "@rbxts/lemon-signal";
import { backpackItemsMatch } from "../shared/BackpackUtil";

type itemKey = string;

@Controller()
export class BackpackController implements OnStart {
	constructor(
		private registry: BackpackRegistry<BackpackItemClientDefinition>,
		private readonly dataController: DataController,
	) {}

	private slotEnums = new Map<Enum.KeyCode, string>([
		[Enum.KeyCode.One, "1"],
		[Enum.KeyCode.Two, "2"],
		[Enum.KeyCode.Three, "3"],
		[Enum.KeyCode.Four, "4"],
		[Enum.KeyCode.Five, "5"],
		[Enum.KeyCode.Six, "6"],
		[Enum.KeyCode.Seven, "7"],
		[Enum.KeyCode.Eight, "8"],
		[Enum.KeyCode.Nine, "9"],
	]);

	private readonly backpackItems = atom<Record<itemKey, BackpackItemData>>(
		{},
	);
	private equippedItem = atom<BackpackItemData | undefined>(undefined);
	private hotbarItems: Record<string, boolean | undefined> = {};
	private Events = BackpackGlobalEvents.createClient({});
	public moveItemEvent = this.Events.moveItem;
	public equipItemEvent = this.Events.equipItem;

	private getItemKey(item: BackpackItemData): itemKey {
		return `${item.type}:${item.id}`;
	}

	private addBackpackItem(item: BackpackItemData) {
		this.backpackItems((current) => ({
			...current,
			[this.getItemKey(item)]: item,
		}));
	}

	private removeBackpackItem(item: BackpackItemData) {
		this.backpackItems((current) => {
			const nextItems = { ...current };

			delete nextItems[this.getItemKey(item)];

			return nextItems;
		});
	}

	public getBackpackItems() {
		return this.backpackItems();
	}

	public observeBackpackItems(
		callback: (items: Record<string, BackpackItemData>) => void,
	) {
		return subscribe(this.backpackItems, callback);
	}

	public observeHotbarSlot(
		slot: BackpackHotbarSlot,
		callback: (item: BackpackItemData | undefined) => void,
	) {
		const disconnect = this.dataController
			.data()
			.Hotbar[slot].Changed((value) => callback(value));
		callback(this.dataController.data().Hotbar[slot]());

		return disconnect;
	}

	public observeEquipped(
		item: BackpackItemData,
		callback: (equipped: boolean) => void,
	) {
		let lastEquipped: boolean = false;
		const disconnect = subscribe(this.equippedItem, (value) => {
			const equipped = backpackItemsMatch(value, item);
			if (lastEquipped === equipped) return;
			lastEquipped = equipped;
			callback(equipped);
		});

		lastEquipped = backpackItemsMatch(this.equippedItem(), item);
		callback(lastEquipped);

		return disconnect;
	}

	public getItemFrameInfo(
		itemType: string,
		id: string,
	): BackpackItemFrameInfo | undefined {
		return this.registry.getItem(itemType)?.getFrameInfo(id);
	}

	public getRegistryItems() {
		return this.registry.getAllItems();
	}

	onStart(): void {
		this.Events.updateEquipped.connect((equipped) => {
			const lastEquipped = this.equippedItem();
			if (lastEquipped) {
				this.itemEquipped(lastEquipped, false);
			}

			this.equippedItem(equipped);
			if (equipped) {
				this.itemEquipped(equipped, true);
			}
		});

		for (let i = 1; i <= 9; i++) {
			const id = tostring(i);
			let lastItem: BackpackItemData | undefined;
			this.observeHotbarSlot(id, (item) => {
				if (item) {
					const key = this.getItemKey(item);
					this.hotbarItems[key] = true;
					this.removeBackpackItem(item);
				}
				if (lastItem) {
					const key = this.getItemKey(lastItem);
					this.hotbarItems[key] = undefined;
					this.addBackpackItem(lastItem);
				}
				lastItem = item;
			});

			continue;
		}

		const hotbar = this.dataController.data().Hotbar();
		assert(hotbar, "No hotbar loaded");

		for (const [type, info] of this.registry.getAllItems()) {
			for (const [_, value] of pairs(hotbar)) {
				if (value.type !== type) continue;
			}
			info.observeItems(
				(id) => {
					const key = this.getItemKey({ id: id, type: type });

					if (!this.hotbarItems[key])
						this.addBackpackItem({ id: id, type: type });
				},
				(id) => {
					this.removeBackpackItem({ id: id, type: type });
				},
			);
		}

		UserInputService.InputBegan.Connect((input, gameProcessedEvent) => {
			if (
				input.UserInputType === Enum.UserInputType.MouseButton1 &&
				input.UserInputState === Enum.UserInputState.Begin &&
				!gameProcessedEvent
			) {
				const equipped = this.equippedItem();
				if (!equipped) return;
				this.activate(equipped);
				return;
			}

			if (input.UserInputType !== Enum.UserInputType.Keyboard) return;
			const keyCode = input.KeyCode;
			const slotNumber = this.slotEnums.get(keyCode);

			if (slotNumber !== undefined) {
				const item = this.dataController.data().Hotbar[slotNumber]();
				if (item) this.equipItemEvent(item);
			}
		});
	}

	private activate(
		//function called to call the types functions
		item: BackpackItemData,
	) {
		const backpackInfo = this.registry.getItem(item.type);
		if (!backpackInfo) return;

		if (backpackInfo.serverActivated) {
			this.Events.activate();
		}

		backpackInfo?.activate?.(item.id);
	}

	private itemEquipped(
		//function called to call the types functions
		item: BackpackItemData,
		equipped: boolean,
	) {
		this.registry.getItem(item.type)?.equip?.(item.id, equipped);
	}
}
