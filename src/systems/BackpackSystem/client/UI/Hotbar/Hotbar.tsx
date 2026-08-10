import React from "@rbxts/react";

import { BackpackItemData } from "systems/BackpackSystem/shared";
import { BackpackHotbarItemFrame } from "./HotbarSlot";
import { BackpackController } from "../../BackpackController";

interface CreateHotbarProps {
	backpack: BackpackController;
	open?: boolean;

	setDraggingItem: (item?: BackpackItemData) => void;
	droppedItem: (item: BackpackItemData) => void;
}

const SLOT_COUNT = 9;

export function CreateHotbar(props: CreateHotbarProps) {
	const hotbarSlots: React.Element[] = [];

	for (let slot = 1; slot <= SLOT_COUNT; slot++) {
		hotbarSlots.push(
			<BackpackHotbarItemFrame
				backpack={props.backpack}
				key={`HotbarSlot_${slot}`}
				slotNumber={slot}
				open={props.open}
				droppedItem={props.droppedItem}
				setDraggingItem={props.setDraggingItem}
			/>,
		);
	}

	return (
		<frame
			Size={UDim2.fromScale(0.4, 0.13)}
			AnchorPoint={new Vector2(0.5, 1)}
			Position={UDim2.fromScale(0.5, 0.98)}
			BackgroundTransparency={1}
		>
			<uilistlayout
				FillDirection={Enum.FillDirection.Horizontal}
				HorizontalAlignment={Enum.HorizontalAlignment.Center}
				VerticalAlignment={Enum.VerticalAlignment.Center}
				SortOrder={Enum.SortOrder.LayoutOrder}
				Padding={new UDim(0.02, 0)}
			/>

			{hotbarSlots}
		</frame>
	);
}
