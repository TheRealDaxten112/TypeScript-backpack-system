import { OnStart, Service } from "@flamework/core";
import { Players } from "@rbxts/services";
import DataValue from "../shared/DataValue";
import { observePlayer } from "@rbxts/observers";
import { DataGlobalEvents } from "../shared/DataNetwork";
import data from "shared/data";
import { DataOptions } from "../shared/DataTypes";
import ProfileStore from "@rbxts/profile-store";
import Signal from "@rbxts/lemon-signal";

type PlayerData = typeof data.template;

@Service()
export class DataService implements OnStart {
	private DATA_PREFIX = "PLAYER_";
	private DEFAULT_PROFILE_STORE_INDEX = "Default";

	private _profiles = new Map<Player, ProfileStore.Profile<any>>();
	private _waitSignals = new Map<Player, Signal>();
	private _removeFunctions: ((player: Player, data: PlayerData) => void)[] =
		[];
	private options!: DataOptions<PlayerData>;
	private Data = new Map<Player, DataValue.Instance<PlayerData>>();
	private playerStore!: ProfileStore.Store<any>;

	private Events = DataGlobalEvents.createServer({
		disableIncomingGuards: true,
	});

	private init(options: DataOptions<PlayerData>) {
		this.options = options;
		this.playerStore = ProfileStore.New(
			options.profileStoreIndex ?? this.DEFAULT_PROFILE_STORE_INDEX,
			options.template as object,
		);

		observePlayer((player) => {
			print(player);
			this.playerAdded(player);

			return () => {
				this.playerRemoved(player);
			};
		});
	}

	private _getDataPrefix(): string {
		return this.options.profileStoreDataPrefix ?? this.DATA_PREFIX;
	}
	private _getProfileKey(userId: number | string): string {
		return `${this._getDataPrefix()}${userId}`;
	}

	private storeCancel(player: Player) {
		return {
			Cancel() {
				return player.Parent !== Players;
			},
		};
	}

	private _initPlayer<T>(player: Player, playerData: PlayerData) {
		this.Events.load(player, playerData);
		const Value = new DataValue<PlayerData>(
			playerData,
			undefined,
			undefined,
			(replicateType: string, path: string[], value, value2) => {
				print(replicateType, player, path, value, value2);
				if (replicateType === "set")
					this.Events.set(player, path, value);
				if (replicateType === "insert")
					this.Events.insert(player, path, value, value2);
				if (replicateType === "remove")
					this.Events.remove(player, path, value);
			},
		);
		this.Data.set(player, Value);

		const waitSignal = this._waitSignals.get(player);
		if (!waitSignal) return;
		waitSignal.Fire();
		waitSignal.Destroy();
		this._waitSignals.delete(player);
	}

	private playerAdded(player: Player) {
		const userId =
			this.options.overridenUserId ??
			this.options.viewedUserId ??
			player.UserId;
		const profileKey = this._getProfileKey(userId);

		if (this.options.resetData && !this.options.viewedUserId) {
			this.playerStore.RemoveAsync(profileKey);
		}

		let profile;
		if (this.options.useMock) {
			profile = this.playerStore.Mock.StartSessionAsync(
				profileKey,
				this.storeCancel(player),
			);
		} else if (this.options.viewedUserId || this.options.dontSave) {
			profile = this.playerStore.GetAsync(profileKey);
		} else {
			profile = this.playerStore.StartSessionAsync(
				profileKey,
				this.storeCancel(player),
			);
		}

		if (!profile) {
			player.Kick("profile not loaded");
			return;
		}

		profile?.AddUserId(userId);
		profile?.Reconcile();
		profile?.OnSessionEnd.Connect(() => {
			if (this._profiles.has(player)) this._profiles.delete(player);
			player.Kick("Profile session ended - Please rejoin");
		});

		if (!player.IsDescendantOf(Players)) {
			player.Kick("Profile load failed - Please rejoin");
			return;
		}

		this._profiles.set(player, profile);
		this._initPlayer(player, profile.Data);

		if (!player.IsDescendantOf(Players)) {
			//check again after the data gets loaded
			player.Kick("Profile load failed - Please rejoin");
			return;
		}
	}

	private playerRemoved(player: Player) {
		const profile = this._profiles.get(player);
		if (!profile) return;

		this._removeFunctions.forEach((callback) => {
			print("Run function");
			const [success, errorMessage] = pcall(
				callback,
				player,
				profile.Data,
			);
			if (!success) warn(errorMessage);
		});

		print(profile.Data);
		profile.EndSession();
		this._profiles.delete(player);

		const waitSignal = this._waitSignals.get(player);
		if (waitSignal) {
			waitSignal.Destroy();
			this._waitSignals.delete(player);
		}

		this.Data.delete(player);
	}

	public addPlayerRemovingCallback(
		callback: (player: Player, data: PlayerData) => void,
	): () => void {
		this._removeFunctions.push(callback);
		print("add function", callback);
		return () => {
			const index = this._removeFunctions.indexOf(callback);
			if (index !== -1) {
				this._removeFunctions.remove(index);
			}
		};
	}

	public data(player: Player) {
		this.waitForData(player);

		return this.Data.get(player);
	}

	/**
	 * waitForData waits for the players data to be loaded
	 */
	public waitForData(player: Player) {
		const data = this.Data.get(player);
		if (data) return data;

		let waitSignal = this._waitSignals.get(player);
		if (!waitSignal) {
			waitSignal = new Signal();
			this._waitSignals.set(player, waitSignal);
		}

		waitSignal.Wait();
		return this.Data.get(player);
	}

	public getProfile(player: Player) {
		return this._profiles.get(player);
	}

	onStart(): void {
		print("DataService Started");
		DataValue.shouldRecordPath = true;
		this.init(data);
	}
}
