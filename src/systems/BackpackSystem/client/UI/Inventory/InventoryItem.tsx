import { RunService, Players } from "services";

import React, {
	forwardRef,
	memo,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "@rbxts/react";

import { useBackpackDrag } from "../Hooks/useItemDrag";
import {
	BackpackItemData,
	BackpackItemFrameInfo,
} from "systems/BackpackSystem/shared";
import { BackpackController } from "../../BackpackController";

const Player = Players.LocalPlayer;
const Mouse = Player.GetMouse();

export interface InventoryItemProps {
	backpack: BackpackController;
	item: BackpackItemData;
	itemInfo: BackpackItemFrameInfo;
	dragging?: boolean; //if the frame is being dragged

	setDraggingItem: (item?: BackpackItemData) => void;
	droppedItem: (item: BackpackItemData) => void;

	Size?: UDim2;
	Position?: UDim2;
	BackgroundTransparency?: number;
	open?: boolean;
}

export const BackpackItemFrame = memo(
	forwardRef<ImageButton, InventoryItemProps>((props) => {
		const frameRef = useRef<ImageButton>();

		const [equipped, setEquipped] = useState(false);
		const [amount, setAmount] = useState(0);

		const equip = useCallback(() => {
			props.backpack.equipItemEvent.fire(props.item);
		}, [props.item]);

		useEffect(() => {
			const disconnect = props.backpack.observeEquipped(
				props.item,
				setEquipped,
			);

			const amountCleanup = props.itemInfo.observeAmount?.(setAmount);

			return () => {
				disconnect();
				amountCleanup?.();
			};
		}, [props.item, props.itemInfo]);

		// --------------------------------------------------
		// Handle dragging
		// --------------------------------------------------

		useEffect(() => {
			if (!props.dragging) {
				return;
			}

			const connection = RunService.RenderStepped.Connect(() => {
				const frame = frameRef.current;

				if (!frame) {
					return;
				}

				frame.Position = UDim2.fromOffset(Mouse.X - 30, Mouse.Y - 30);
			});

			return () => {
				connection.Disconnect();
			};
		}, [props.dragging]);

		const { dragging, onMouseDown } = useBackpackDrag({
			disabled: !props.open,
			onDragEnd: () => {
				props.setDraggingItem(undefined);
				props.droppedItem(props.item);
			},
			onDragStart: () => {
				props.setDraggingItem(props.item);
			},
			onClick: equip,
		});

		return (
			<imagebutton
				Visible={!dragging}
				Size={props.Size ?? UDim2.fromOffset(60, 60)}
				Position={props.Position}
				BackgroundColor3={Color3.fromRGB(50, 50, 50)}
				BackgroundTransparency={props.BackgroundTransparency ?? 0}
				BorderSizePixel={0}
				// Image={
				// 	UISettings.HotbarItemBackground
				// }
				ImageTransparency={props.BackgroundTransparency ?? 0}
				ImageColor3={
					equipped
						? Color3.fromRGB(0, 255, 0)
						: Color3.fromRGB(255, 255, 255)
				}
				ref={frameRef}
				Event={{
					MouseButton1Down: onMouseDown,
				}}
			>
				<textlabel
					Size={UDim2.fromScale(0.7, 0.6)}
					Position={UDim2.fromScale(0.5, 0.5)}
					AnchorPoint={new Vector2(0.5, 0.5)}
					BackgroundTransparency={1}
					Text={props.itemInfo.text}
					TextColor3={Color3.fromRGB(255, 255, 255)}
					// FontFace={Font}
					TextScaled
				/>

				{amount > 1 && (
					<textlabel
						Size={UDim2.fromScale(0.3, 0.3)}
						Position={UDim2.fromScale(1, 1)}
						AnchorPoint={new Vector2(1, 1)}
						BackgroundTransparency={1}
						Text={`${amount}x`}
						TextScaled
						TextColor3={Color3.fromRGB(255, 255, 255)}
						// FontFace={Font}
					/>
				)}

				{/* {props.itemInfo.Model && (
						<UISettings.CreateItemView
							Size={UDim2.fromScale(
								0.5,
								0.5,
							)}
							Position={UDim2.fromScale(
								0.5,
								0.5,
							)}
							AnchorPoint={
								new Vector2(
									0.5,
									0.5,
								)
							}
							Model={
								props.itemInfo
									.Model
							}
						/>
					)} */}

				{equipped && (
					<uistroke
						ApplyStrokeMode={Enum.ApplyStrokeMode.Border}
						Color={Color3.fromRGB(0, 255, 0)}
						Thickness={2}
					/>
				)}
			</imagebutton>
		);
	}),
);
