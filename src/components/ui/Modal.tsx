"use client";

import type { ComponentProps } from "react";

export default function Modal({ onClick, ...props }: ComponentProps<"dialog">) {
    return (
        <dialog
            {...props}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented || event.target !== event.currentTarget) {
                    return;
                }

                const bounds = event.currentTarget.getBoundingClientRect();
                if (
                    event.clientX < bounds.left ||
                    event.clientX > bounds.right ||
                    event.clientY < bounds.top ||
                    event.clientY > bounds.bottom
                ) {
                    event.currentTarget.close();
                }
            }}
        />
    );
}
