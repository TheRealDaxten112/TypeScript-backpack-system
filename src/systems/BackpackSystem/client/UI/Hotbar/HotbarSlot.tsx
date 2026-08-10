import React, { useEffect, useRef, useState } from "@rbxts/react";

import { BackpackController } from "../../BackpackController";
import { BackpackItemFrame } from "../Inventory/InventoryItem";
import { BackpackItemData } from "systems/BackpackSystem/shared";

interface Props {
	backpack: BackpackController;
	slotNumber: number;
	setDraggingItem: (item?: BackpackItemData) => void;
	droppedItem: (item: BackpackItemData) => void;
	open?: boolean;
}

export function BackpackHotbarItemFrame(props: Props) {
	const itemRef = useRef<ImageButton>();
	const [item, setItem] = useState<BackpackItemData>();

	const itemInfo =
		item && props.backpack.getItemFrameInfo(item?.type, item?.id);

	// Observe this slot
	useEffect(() => {
		const disconnect = props.backpack.observeHotbarSlot(
			tostring(props.slotNumber),
			setItem,
		);

		return () => disconnect();
	}, [props.slotNumber]);

	return (
		<imagelabel
			Size={new UDim2(0, 60, 1, 0)}
			LayoutOrder={props.slotNumber}
			BackgroundTransparency={0.5}
			BackgroundColor3={Color3.fromRGB(0, 0, 0)}
			BorderSizePixel={0}
			Image=""
			Visible={props.open || item !== undefined}
		>
			<textlabel
				Size={UDim2.fromScale(0.3, 0.3)}
				Position={UDim2.fromScale(0.1, 0.1)}
				BackgroundTransparency={1}
				Text={tostring(props.slotNumber)}
				TextScaled
				TextColor3={Color3.fromRGB(255, 255, 255)}
				// FontFace={UISettings.Font}
				ZIndex={2}
			/>

			<uiaspectratioconstraint
				AspectRatio={1}
				DominantAxis={Enum.DominantAxis.Height}
			/>

			{item && itemInfo && (
				<BackpackItemFrame
					backpack={props.backpack}
					ref={itemRef}
					item={item}
					itemInfo={itemInfo}
					setDraggingItem={props.setDraggingItem}
					droppedItem={props.droppedItem}
					Size={UDim2.fromScale(1, 1)}
					open={props.open}
				/>
			)}
		</imagelabel>
	);
}
