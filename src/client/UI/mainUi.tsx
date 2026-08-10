import React from "@rbxts/react";
import { BackpackUI } from "systems/BackpackSystem/client/UI/Backpack";

export = () => {
	return (
		<frame Size={UDim2.fromScale(1, 1)} BackgroundTransparency={1}>
			<BackpackUI />
		</frame>
	);
};
