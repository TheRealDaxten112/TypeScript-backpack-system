import { Players, UserInputService, StarterGui } from "services";
import React, { useEffect, useState } from "@rbxts/react";

import {
	BackpackHotbarSlot,
	BackpackItemData,
} from "systems/BackpackSystem/shared";
import { BackpackController } from "../BackpackController";
import { CreateHotbar } from "./Hotbar/Hotbar";
import { CreateInventory } from "./Inventory/Inventory";
import { BackpackItemFrame } from "./Inventory/InventoryItem";
import { Dependency } from "@flamework/core";

const Player = Players.LocalPlayer;
const PlayerGui = Player.WaitForChild("PlayerGui") as PlayerGui;
const Mouse = Player.GetMouse();

interface BackpackUIProps {
	controls?: {
		open?: boolean;
	};
}

export function BackpackUI(props: BackpackUIProps) {
	StarterGui.SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false);
	const backpack = Dependency<BackpackController>();
	const [draggingItem, setDraggingItem] = React.useState<
		BackpackItemData | undefined
	>();

	const [isOpen, setIsOpen] = useState(props.controls?.open ?? false);

	// --------------------------------------------------
	// Toggle backpack
	// --------------------------------------------------

	useEffect(() => {
		const connection = UserInputService.InputBegan.Connect(
			(input, gameProcessed) => {
				if (gameProcessed) {
					return;
				}

				if (input.KeyCode !== Enum.KeyCode.Backquote) {
					return;
				}

				setIsOpen((current) => !current);
			},
		);

		return () => {
			connection.Disconnect();
		};
	}, []);

	// --------------------------------------------------
	// Drop item
	// --------------------------------------------------
	function getDroppedSlot(): BackpackHotbarSlot | undefined {
		const droppedGuis = PlayerGui.GetGuiObjectsAtPosition(Mouse.X, Mouse.Y);

		for (const gui of droppedGuis) {
			if (!gui.Name.match("^HotbarSlot_")[0]) {
				continue;
			}

			const slotNumber = gui.Name.sub(12);

			return slotNumber;
		}
		return undefined;
	}

	function handleDrop(item: BackpackItemData) {
		const slotNumber = getDroppedSlot();
		print("drop item", item, slotNumber);

		backpack.moveItemEvent.fire(item, slotNumber);
	}
	// --------------------------------------------------
	// Dragged item info
	// --------------------------------------------------
	const dragItem = draggingItem;
	const dragItemInfo = dragItem
		? backpack.getItemFrameInfo(dragItem.type, dragItem.id)
		: undefined;

	// --------------------------------------------------
	// Render
	// --------------------------------------------------
	return (
		<frame
			Size={UDim2.fromScale(1, 1)}
			BackgroundTransparency={1}
			ZIndex={3}
		>
			<frame
				key="Hotbar"
				Size={UDim2.fromScale(1, 1)}
				BackgroundTransparency={1}
			>
				<CreateHotbar
					backpack={backpack}
					open={isOpen}
					droppedItem={handleDrop}
					setDraggingItem={setDraggingItem}
				/>
			</frame>

			{isOpen && (
				<CreateInventory
					backpack={backpack}
					setDraggingItem={setDraggingItem}
					droppedItem={handleDrop}
				/>
			)}

			{isOpen && dragItem && dragItemInfo && (
				<BackpackItemFrame
					backpack={backpack}
					item={dragItem}
					dragging={true}
					itemInfo={dragItemInfo}
					Size={UDim2.fromOffset(60, 60)}
					Position={UDim2.fromOffset(Mouse.X - 30, Mouse.Y - 30)}
					setDraggingItem={setDraggingItem}
					droppedItem={handleDrop}
					open
				/>
			)}
		</frame>
	);
}
