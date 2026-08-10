import { Networking } from "@flamework/networking";

type path = string[];

interface ClientToServerEvents {}

interface ServerToClientEvents {
	load(data: any): void;
	set(path: path, value?: any | [any] | { any: any }): void;
	insert(path: path, item: any, pos?: number): void;
	remove(path: path, pos?: number): void;
}

export const DataGlobalEvents = Networking.createEvent<
	ClientToServerEvents,
	ServerToClientEvents
>();
