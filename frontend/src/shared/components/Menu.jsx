import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const MARGIN = 8;
const GAP = 6;

export default function Menu({
  open,
  anchorRef,
  onClose,
  children,
  align = "right",
  width = 208,
}) {
  const menuRef = useRef(null);
  const [position, setPosition] = useState({ top: 0, left: 0, visibility: "hidden" });

  const reposition = useCallback(() => {
    const anchor = anchorRef?.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    const height = menuRef.current?.offsetHeight ?? 0;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const flip = spaceBelow < height + GAP + MARGIN && spaceAbove > spaceBelow;

    const top = flip
      ? Math.max(MARGIN, rect.top - height - GAP)
      : Math.min(rect.bottom + GAP, window.innerHeight - height - MARGIN);

    const preferredLeft = align === "left" ? rect.left : rect.right - width;
    const left = Math.min(Math.max(MARGIN, preferredLeft), window.innerWidth - width - MARGIN);

    setPosition({ top, left, visibility: "visible" });
  }, [anchorRef, align, width]);

  useLayoutEffect(() => {
    if (!open) {
      setPosition((current) => ({ ...current, visibility: "hidden" }));
      return;
    }
    reposition();
  }, [open, reposition]);

  useEffect(() => {
    if (!open) return undefined;
    const handle = () => reposition();
    window.addEventListener("scroll", handle, true);
    window.addEventListener("resize", handle);
    return () => {
      window.removeEventListener("scroll", handle, true);
      window.removeEventListener("resize", handle);
    };
  }, [open, reposition]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      const anchor = anchorRef?.current;
      if (menuRef.current?.contains(event.target)) return;
      if (anchor?.contains(event.target)) return;
      onClose?.();
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return createPortal(
    <div
      ref={menuRef}
      className="menu"
      role="menu"
      style={{ position: "fixed", top: position.top, left: position.left, width, visibility: position.visibility }}
    >
      {children}
    </div>,
    document.body,
  );
}
