import { OnStart, Service } from "@flamework/core";
import "systems/BackpackSystem/shared";
import {
	BackpackItemServerDefinition,
	BackpackRegistry,
} from "systems/BackpackSystem/shared";
import { ToolDefinition } from "../shared/BackpackToolDefinition";
import { DataService } from "systems/DataSystem/server/DataService";

@Service()
export class ToolService implements OnStart {
	constructor(
		private registry: BackpackRegistry<BackpackItemServerDefinition>,
		private dataService: DataService,
	) {}

	onStart(): void {
		const dataService = this.dataService;
		this.registry.register({
			...ToolDefinition,
			isAvailable(player, id) {
				return true;
			},

			activate(player, id) {
				print(
					player.Name,
					"used",
					id,
					dataService.data(player)?.Tools(),
				);

				if (id === "add") {
					dataService.data(player)?.Tools["Tool"]("");
					return;
				}

				dataService.data(player)?.Tools[id](undefined);
				print(dataService.data(player)?.Tools());
			},

			equip(player, id, equipped) {
				print("Server equip", id, equipped);
			},

			observeItems(player, added, removed) {
				task.spawn(() => {
					const Tools = dataService.data(player)?.Tools();
					if (Tools) {
						for (const [id] of pairs(Tools)) {
							added(id, true);
						}
					}
				});

				const addedCleanup = dataService
					.data(player)
					?.Tools.OnKeyAdded((key) => {
						print("added", key);
						added(key);
					});

				const removedCleanup = dataService
					.data(player)
					?.Tools.OnKeyRemoved((key) => {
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
