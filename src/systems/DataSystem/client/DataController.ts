import { Controller, OnStart } from "@flamework/core";
import { DataGlobalEvents } from "../shared/DataNetwork";
import { RunService } from "@rbxts/services";
import DataValue from "../shared/DataValue";
import Signal from "@rbxts/lemon-signal";
import data from "shared/data";

type PlayerData = typeof data.template;

@Controller()
export class DataController implements OnStart {
	private Events = DataGlobalEvents.createClient({
		disableIncomingGuards: true,
	});
	private loadedSignal = new Signal();
	private hasLoaded = false;
	private _data!: DataValue.Instance<PlayerData>;

	onStart(): void {
		print("Data Controller started");
		this.Events.load.connect((data) => {
			print("Load", data);
			this.load(data);
		});
		this.Events.set.connect((path, value) => {
			print(path, value);
			this.get(path)(value);
			print(this.get(path)());
		});
		this.Events.remove.connect((path, pos) => {
			this.get(path).Remove(pos);
		});
		this.Events.insert.connect((path, item, pos) => {
			this.get(path).Insert(pos);
		});

		this.init(data.template);
	}

	public data(): DataValue.Instance<PlayerData> {
		if (!this.hasLoaded) this.loadedSignal.Wait();

		return this._data;
	}

	private get(path: string[]): DataValue.Instance<any> {
		if (!this.hasLoaded) this.loadedSignal.Wait();

		let current = this._data as DataValue.Instance<any>;
		for (let i = path.size() - 1; i >= 1; i--) {
			const key = path[i];
			current = (current as Record<string, DataValue.Instance<any>>)[key];
		}

		const key = path[0];
		return (current as Record<string, DataValue.Instance<any>>)[key];
	}

	private init(template: PlayerData) {
		if (!RunService.IsRunning()) {
			this.load(template);
		}

		if (this.hasLoaded) return this._data;

		this.loadedSignal.Wait();

		return this._data;
	}

	private load(data: PlayerData) {
		this._data = new DataValue(data);
		print(this._data());
		this.hasLoaded = true;
		this.loadedSignal.Fire();
	}
}
