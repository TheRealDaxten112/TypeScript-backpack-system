import { OnStart, Service } from "@flamework/core";
import "systems/BackpackSystem/shared";
import {
	BackpackItemServerDefinition,
	BackpackRegistry,
} from "systems/BackpackSystem/shared";
import { PlatDefinition } from "../shared/BackpackPlantDefinition";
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
			...PlatDefinition,
			isAvailable(player, id) {
				return true;
			},

			activate(player, id) {
				dataService.data(player)?.Plants[id](undefined);
			},

			equip(player, id, equipped) {},

			observeItems(player, added, removed) {
				task.spawn(() => {
					const Plants = dataService.data(player)?.Plants();
					if (Plants) {
						for (const [id] of pairs(Plants)) {
							added(id, true);
						}
					}
				});

				const addedCleanup = dataService
					.data(player)
					?.Plants.OnKeyAdded((key) => {
						print("added", key);
						added(key);
					});

				const removedCleanup = dataService
					.data(player)
					?.Plants.OnKeyRemoved((key) => {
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
