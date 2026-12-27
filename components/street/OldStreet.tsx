"use client";

import dynamic from "next/dynamic";

/** The older street, whose code is fetched only by the devices that chose it. The town has enough to load. */
export const OldStreet = dynamic(() => import("@/components/street/Street").then((m) => m.Street));
