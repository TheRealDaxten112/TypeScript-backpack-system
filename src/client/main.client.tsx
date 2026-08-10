import { Players } from "services";
import { Flamework } from "@flamework/core";
import "./generatedSystems";
import ReactRoblox from "@rbxts/react-roblox";
import React from "@rbxts/react";
import Main from "./UI/mainUi";

Flamework.ignite();

const player = Players.LocalPlayer;
const playerGui = player.WaitForChild("PlayerGui");

const screenUI = new Instance("ScreenGui");
screenUI.Name = "GameUI";
screenUI.ResetOnSpawn = false;
screenUI.IgnoreGuiInset = false;
screenUI.DisplayOrder = 1;
screenUI.ZIndexBehavior = Enum.ZIndexBehavior.Sibling;
screenUI.Parent = playerGui;

const root = ReactRoblox.createRoot(screenUI);
root.render(<Main />);
