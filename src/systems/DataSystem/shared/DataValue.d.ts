type ChangedCallback<T> = (
	value: T,
	prevValue: T | undefined,
	prevKey?: string,
) => void;

type KeyCallback<T> = (key: string, value: T) => void;

type ArrayInsert<T> = (
	item: T,
	pos?: number,
	shouldReplicate?: boolean,
) => void;

type ArrayRemove<T> = (
	pos?: number,
	shouldReplicate?: boolean,
) => T | undefined;

type ValueChildren<T> = T extends object
	? {
			[K in keyof T]: ValueInstance<T[K]>;
		}
	: {};

type ValueMethods<T> = {
	Changed: (cb: ChangedCallback<T>) => () => void;

	Insert: T extends readonly unknown[] ? ArrayInsert<T[number]> : never;

	Remove: T extends readonly unknown[] ? ArrayRemove<T[number]> : never;

	OnInsert: T extends readonly unknown[]
		? (cb: (item: T[number], pos?: number) => void) => () => void
		: never;

	OnRemove: T extends readonly unknown[]
		? (cb: (item: T[number], pos?: number) => void) => () => void
		: never;

	OnKeyAdded: T extends object
		? (cb: KeyCallback<unknown>) => () => void
		: never;

	OnKeyRemoved: T extends object
		? (cb: KeyCallback<unknown>) => () => void
		: never;
};

type ValueInstance<T> = ((
	newValue?: T | ((prev: T) => T),
	shouldReplicate?: boolean,
) => T) &
	ValueMethods<T> &
	ValueChildren<T>;

interface ValueConstructor {
	new <T>(
		raw: T,
		key?: string,
		parent?: ValueInstance<unknown>,
		replicator?: (
			replicateType: string,
			path: string[],
			value?: any,
			value2?: any,
		) => void,
	): ValueInstance<T>;

	<T>(
		raw: T,
		key?: string,
		parent?: ValueInstance<unknown>,
	): ValueInstance<T>;

	shouldRecordPath: boolean;
}

declare const Value: ValueConstructor;

declare namespace Value {
	export type Instance<T> = ValueInstance<T>;
}

export = Value;
