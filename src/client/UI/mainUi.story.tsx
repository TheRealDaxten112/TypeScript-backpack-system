import React from "@rbxts/react";
import ReactRoblox from "@rbxts/react-roblox";
import { CreateReactStory } from "@rbxts/ui-labs";
import Main from "./mainUi";

export = CreateReactStory(
	{
		react: React,
		reactRoblox: ReactRoblox,
	},
	() => <Main />,
);
