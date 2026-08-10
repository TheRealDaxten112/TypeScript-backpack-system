import React, { useMemo, useRef, useState } from "@rbxts/react";

import { BackpackItemData } from "systems/BackpackSystem/shared";
import { BackpackItemFrame } from "./InventoryItem";
import { BackpackController } from "../../BackpackController";

interface CreateInventoryProps {
	backpack: BackpackController;
	setDraggingItem: (item?: BackpackItemData) => void;
	droppedItem: (item: BackpackItemData) => void;
}

const white = Color3.fromRGB(255, 255, 255);

export function CreateInventory(props: CreateInventoryProps) {
	const [items, setItems] = React.useState<Record<string, BackpackItemData>>(
		{},
	);

	const [filter, setFilter] = useState<string | undefined>();

	const [searchText, setSearchText] = useState("");

	const searchRef = useRef<TextBox>();

	// --------------------------------------------------
	// Observe inventory
	// --------------------------------------------------

	React.useEffect(() => {
		setItems(props.backpack.getBackpackItems());

		return props.backpack.observeBackpackItems(setItems);
	}, [props.backpack]);
	const itemList: BackpackItemData[] = [];

	for (const [, item] of pairs(items)) {
		itemList.push(item);
	}

	// --------------------------------------------------
	// Filter items
	// --------------------------------------------------

	const visibleItems = useMemo(() => {
		const search = searchText.lower();

		return itemList.filter((item) => {
			if (filter !== undefined && item.type !== filter) {
				return false;
			}

			if (search === "") {
				return true;
			}

			const info = props.backpack.getItemFrameInfo(item.type, item.id);

			if (!info) {
				return false;
			}

			return info.text.lower().find(search)[0] !== undefined;
		});
	}, [items, filter, searchText]);

	// --------------------------------------------------
	// Render items
	// --------------------------------------------------

	const itemElements = visibleItems.map((item) => {
		const itemInfo = props.backpack.getItemFrameInfo(item.type, item.id);

		if (!itemInfo) {
			return undefined;
		}

		return (
			<BackpackItemFrame
				open={true}
				backpack={props.backpack}
				key={`${item.type}:${item.id}`}
				item={item}
				itemInfo={itemInfo}
				setDraggingItem={props.setDraggingItem}
				droppedItem={props.droppedItem}
			/>
		);
	});

	// --------------------------------------------------
	// Render filters
	// --------------------------------------------------

	const filterElements = [];

	for (const [type, info] of props.backpack.getRegistryItems()) {
		if (!info.filter) {
			continue;
		}

		const selected = filter === type;

		filterElements.push(
			<imagebutton
				key={type}
				Size={UDim2.fromScale(1, 0.3)}
				BackgroundColor3={Color3.fromRGB(0, 0, 0)}
				BackgroundTransparency={0.5}
				Event={{
					Activated: () => {
						setFilter((current) =>
							current === type ? undefined : type,
						);
					},
				}}
			>
				<uiaspectratioconstraint />

				<textlabel
					Size={UDim2.fromScale(1, 0.3)}
					Position={UDim2.fromScale(0.5, 1)}
					AnchorPoint={new Vector2(0.5, 1)}
					BackgroundTransparency={1}
					Text={info.filter.text}
					// FontFace={Font}
					TextScaled
					TextColor3={white}
				/>

				<imagelabel
					Size={UDim2.fromScale(0.5, 0.5)}
					Position={UDim2.fromScale(0.5, 0.5)}
					AnchorPoint={new Vector2(0.5, 0.5)}
					BackgroundTransparency={1}
					Image={info.filter.image}
				/>

				<uicorner CornerRadius={new UDim(0.05, 0)} />

				{selected && <uistroke Color={Color3.fromRGB(28, 233, 1)} />}
			</imagebutton>,
		);
	}

	// --------------------------------------------------
	// UI
	// --------------------------------------------------

	return (
		<frame
			Size={UDim2.fromScale(0.3, 0.5)}
			AnchorPoint={new Vector2(0.5, 1)}
			Position={UDim2.fromScale(0.5, 0.85)}
			BackgroundColor3={Color3.fromRGB(0, 0, 0)}
			BackgroundTransparency={0.5}
		>
			{/* Title */}

			<textlabel
				Size={UDim2.fromScale(0.5, 0.1)}
				Position={UDim2.fromScale(0.02, 0)}
				BackgroundTransparency={1}
				Text="Backpack"
				TextXAlignment={Enum.TextXAlignment.Left}
				TextColor3={white}
				// FontFace={Font}
				TextScaled
			/>

			{/* Filters */}

			<frame
				Size={UDim2.fromScale(0.15, 1)}
				Position={UDim2.fromScale(-0.02, 0.5)}
				AnchorPoint={new Vector2(1, 0.5)}
				BackgroundTransparency={1}
			>
				<uilistlayout
					HorizontalAlignment={Enum.HorizontalAlignment.Right}
					Padding={new UDim(0, 10)}
				/>

				{filterElements}
			</frame>

			{/* Search */}

			<frame
				Size={UDim2.fromScale(0.3, 0.08)}
				Position={UDim2.fromScale(0.99, 0.01)}
				AnchorPoint={new Vector2(1, 0)}
				BackgroundTransparency={0.5}
				BackgroundColor3={Color3.fromRGB(0, 0, 0)}
			>
				<imagelabel
					Size={UDim2.fromScale(0.2, 1)}
					BackgroundTransparency={1}
					Image="rbxassetid://118685771787843"
					ScaleType={Enum.ScaleType.Fit}
				/>

				<textbox
					ref={searchRef}
					Size={UDim2.fromScale(0.8, 1)}
					Position={UDim2.fromScale(1, 0.5)}
					AnchorPoint={new Vector2(1, 0.5)}
					BackgroundTransparency={1}
					Text={searchText}
					PlaceholderText="Search"
					TextXAlignment={Enum.TextXAlignment.Left}
					TextScaled
					// FontFace={Font}
					TextColor3={white}
					Event={{
						FocusLost: () => {
							const textBox = searchRef.current;

							if (!textBox) {
								return;
							}

							setSearchText(textBox.Text);
						},
					}}
				/>
			</frame>

			{/* Inventory */}

			<scrollingframe
				Size={UDim2.fromScale(1, 0.9)}
				AnchorPoint={new Vector2(0.5, 1)}
				Position={UDim2.fromScale(0.5, 1)}
				BackgroundTransparency={1}
				CanvasSize={new UDim2(0, 0, 0, 0)}
				AutomaticCanvasSize={Enum.AutomaticSize.Y}
			>
				<uipadding
					PaddingTop={new UDim(0.02, 0)}
					PaddingBottom={new UDim(0.02, 0)}
					PaddingLeft={new UDim(0.02, 0)}
					PaddingRight={new UDim(0.02, 0)}
				/>

				<uigridlayout
					CellSize={UDim2.fromOffset(60, 60)}
					CellPadding={UDim2.fromScale(0.02, 0.02)}
					FillDirection={Enum.FillDirection.Horizontal}
					HorizontalAlignment={Enum.HorizontalAlignment.Center}
					VerticalAlignment={Enum.VerticalAlignment.Top}
					SortOrder={Enum.SortOrder.LayoutOrder}
				/>

				{itemElements}
			</scrollingframe>
		</frame>
	);
}
