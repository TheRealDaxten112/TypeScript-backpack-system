import { Controller, OnStart } from "@flamework/core";
import {
	BackpackItemClientDefinition,
	BackpackRegistry,
} from "systems/BackpackSystem/shared";
import { ToolDefinition } from "../shared/BackpackToolDefinition";
import { DataController } from "systems/DataSystem/client/DataController";

@Controller()
export class ToolController implements OnStart {
	constructor(
		private registry: BackpackRegistry<BackpackItemClientDefinition>,
		private dataController: DataController,
	) {}

	onStart(): void {
		print("Tool Controller Started");
		const dataController = this.dataController;
		this.registry.register({
			...ToolDefinition,
			filter: {
				text: "Tool",
				image: "rbxassetid://11444144374",
			},

			getFrameInfo(id: string) {
				return {
					text: id,
					image: "rbxassetid://123456",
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
					const Tools = dataController.data().Tools();
					if (Tools) {
						for (const [id] of pairs(Tools)) {
							added(id);
						}
					}
				});

				const addedCleanup = dataController
					.data()
					.Tools.OnKeyAdded((key) => {
						added(key);
					});

				const removedCleanup = dataController
					.data()
					.Tools.OnKeyRemoved((key) => {
						print("item removed", key);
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
