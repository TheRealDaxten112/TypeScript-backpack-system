import { Controller, OnStart } from "@flamework/core";
import {
	BackpackItemClientDefinition,
	BackpackRegistry,
} from "systems/BackpackSystem/shared";
import { PlatDefinition } from "../shared/BackpackPlantDefinition";
import { DataController } from "systems/DataSystem/client/DataController";

@Controller()
export class ToolController implements OnStart {
	constructor(
		private registry: BackpackRegistry<BackpackItemClientDefinition>,
		private dataController: DataController,
	) {}

	onStart(): void {
		const dataController = this.dataController;
		this.registry.register({
			...PlatDefinition,
			filter: {
				text: "Plant",
				image: "rbxassetid://99640322916834",
			},

			getFrameInfo(id: string) {
				return {
					text: id,
				};
			},

			equip(id, equipped) {
				print("Tool equipped ", id, equipped);
			},

			activate(id) {
				print("Tool activated ", id);
			},

			isAvailable(id) {
				return true;
			},

			observeItems(added, removed) {
				task.spawn(() => {
					const Tools = dataController.data().Plants();
					if (Tools) {
						for (const [id] of pairs(Tools)) {
							added(id);
						}
					}
				});

				const addedCleanup = dataController
					.data()
					.Plants.OnKeyAdded((key) => {
						added(key);
					});

				const removedCleanup = dataController
					.data()
					.Plants.OnKeyRemoved((key) => {
						removed(key);
					});

				return () => {
					if (addedCleanup) addedCleanup();
					if (removedCleanup) removedCleanup();
				};
			},
		});
	}
}
