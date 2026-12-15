import { useEffect } from "react";

export const GamePassiveScripts = () => {
  useEffect(() => {
    const handleAction = (e: Event) => {
      if (e.type === "contextmenu") e.preventDefault();
    };

    window.addEventListener("contextmenu", handleAction);

    return () => {
      window.removeEventListener("contextmenu", handleAction);
    };
  }, []);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    };

    const handleGesturestart = (e: Event) => {
      e.preventDefault();
    };

    const handleKeyZoom = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        ["+", "-", "=", "_", "0"].includes(e.key)
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("gesturestart", handleGesturestart, {
      passive: false,
    });
    window.addEventListener("keydown", handleKeyZoom);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("gesturestart", handleGesturestart);
      window.removeEventListener("keydown", handleKeyZoom);
    };
  }, []);

  return null;
};
