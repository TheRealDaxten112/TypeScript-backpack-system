import React from "@rbxts/react";
import ReactRoblox from "@rbxts/react-roblox";
import { BackpackUI } from "./Backpack";
import { CreateReactStory } from "@rbxts/ui-labs";

export = CreateReactStory(
	{
		controls: {
			open: true,
		},
		react: React,
		reactRoblox: ReactRoblox,
	},
	() => <BackpackUI />,
);
