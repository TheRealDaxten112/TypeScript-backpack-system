import { Players, UserInputService } from "services";

const Player = Players.LocalPlayer;
const Mouse = Player.GetMouse();

import { useCallback, useEffect, useRef, useState } from "@rbxts/react";

interface InventoryDragOptions {
	disabled?: boolean;
	onClick: () => void;
	onDragStart: () => void;
	onDragEnd: () => void;
}

export function useBackpackDrag(options: InventoryDragOptions) {
	const [dragging, setDragging] = useState(false);
	const moveConnection = useRef<RBXScriptConnection>();
	const releaseConnection = useRef<RBXScriptConnection>();

	const cleanupConnections = useCallback(() => {
		moveConnection.current?.Disconnect();
		releaseConnection.current?.Disconnect();

		moveConnection.current = undefined;
		releaseConnection.current = undefined;
	}, []);

	const onMouseDown = useCallback(() => {
		if (options.disabled) {
			print("Disabled");
			options.onClick();
			return;
		}

		let draggingActive = false;
		const startPosition = new Vector2(Mouse.X, Mouse.Y);

		moveConnection.current = Mouse.Move.Connect(() => {
			const currentPosition = new Vector2(Mouse.X, Mouse.Y);

			if (
				!draggingActive &&
				currentPosition.sub(startPosition).Magnitude > 5
			) {
				setDragging(true);
				draggingActive = true;

				options.onDragStart();
			}
		});

		releaseConnection.current = UserInputService.InputEnded.Connect(
			(input) => {
				print(input, input.UserInputType);
				if (input.UserInputType !== Enum.UserInputType.MouseButton1) {
					return;
				}

				cleanupConnections();

				if (!draggingActive) {
					options.onClick();
					return;
				}

				draggingActive = false;
				options.onDragEnd();
				task.wait(0.1);
				setDragging(false);
			},
		);
	}, [
		options.disabled,
		options.onClick,
		options.onDragEnd,
		options.onDragStart,
		cleanupConnections,
	]);

	useEffect(() => {
		return () => {
			cleanupConnections();
		};
	}, [cleanupConnections]);

	return {
		dragging,
		onMouseDown,
	};
}
