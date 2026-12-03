import { useState, useRef } from "react";
import leftImg from "../../../images/hrt1.png";
import rightImg from "../../../images/hrt2.png";

export function DraggableItem({
  item,
  section,
  index,
  onDragStart,
  onTapStart,
  onTouchDragEnd,
  isSelected,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [touchDragging, setTouchDragging] = useState(false);
  const itemRef = useRef(null);

  const handleDragStart = () => {
    setIsDragging(true);
    onDragStart(section, index);
  };

  const handleDragEnd = () => setIsDragging(false);

  // ---- REAL TOUCH DRAG: finger moves the piece, release over a column drops it ----//
  const handleTouchStart = (e) => {
    // Pick the piece up immediately
    onTapStart?.(section, index);
    setTouchDragging(true);

    const touch = e.touches[0];
    const el = itemRef.current;
    if (el) {
      el._offsetX = touch.clientX - el.getBoundingClientRect().left;
      el._offsetY = touch.clientY - el.getBoundingClientRect().top;
    }
  };

  const handleTouchMove = (e) => {
    if (!touchDragging) return;
    e.preventDefault(); // stop page scrolling while dragging

    const el = itemRef.current;
    const touch = e.touches[0];
    if (el) {
      // Move the visual piece with the finger
      el.style.transform = `translate(${
        touch.clientX - el._offsetX - el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).left || 0)
      }px, ${touch.clientY - el._offsetY - el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).top || 0)}px)`;
      el.style.zIndex = "50";
    }

    // Highlight the drop target under the finger
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const column = target?.closest("[data-drop-zone]");
    document.querySelectorAll("[data-drop-zone]").forEach((zone) => {
      zone.classList.remove("drop-zone-active");
    });
    if (column) column.classList.add("drop-zone-active");
  };

  const handleTouchEnd = (e) => {
    if (!touchDragging) return;
    setTouchDragging(false);

    const el = itemRef.current;
    if (el) {
      el.style.transform = "";
      el.style.zIndex = "";
    }

    // Find which column the finger released over
    const changedTouch = e.changedTouches[0];
    const target = document.elementFromPoint(changedTouch.clientX, changedTouch.clientY);
    const column = target?.closest("[data-drop-zone]");

    document.querySelectorAll("[data-drop-zone]").forEach((zone) => {
      zone.classList.remove("drop-zone-active");
    });

    if (column) {
      onTouchDragEnd?.(column.dataset.dropZone);
    }
  };

  return (
    <div
      ref={itemRef}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onClick={() => onTapStart?.(section, index)}
      role="button"
      aria-label={`heart piece ${item.side}`}
      className={`w-12 sm:w-20 lg:w-[7.5rem] h-24 sm:h-40 lg:h-[15rem] my-2 sm:my-4 lg:my-6 mx-auto cursor-grab select-none transition-transform duration-200 ${
        isDragging || isSelected || touchDragging
          ? "scale-110 rotate-2 cursor-grabbing"
          : ""
      }`}
      style={{
        filter:
          isDragging || isSelected || touchDragging
            ? "drop-shadow(0 0.5rem 1.25rem rgba(255, 105, 180, 0.4))"
            : "drop-shadow(0 0.25rem 0.75rem rgba(255, 105, 180, 0.2))",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
        touchAction: "none", // prevent scrolling from stealing the drag
      }}
    >
      <img
        src={item.side === "left" ? leftImg : rightImg}
        alt={`heart-${item.side}`}
        className="w-full h-full block object-contain pointer-events-none"
        draggable={false}
      />
    </div>
  );
}

export function PairedItem() {
  return (
    <div
      className="flex gap-0 my-2 sm:my-4 lg:my-6 mx-auto w-24 sm:w-48 lg:w-[15rem] h-24 sm:h-48 lg:h-[15rem] relative z-10 before:content-[''] before:absolute before:-inset-2 sm:before:-inset-4 lg:before:-inset-6 before:rounded-full before:pointer-events-none"
      style={{
        background:
          "radial-gradient(circle, rgba(255, 105, 180, 0.3) 0%, transparent 70%)",
      }}
    >
      <div className="w-12 sm:w-24 lg:w-[7.5rem] h-24 sm:h-48 lg:h-[15rem]">
        <img src={leftImg} alt="left-heart" draggable={false} className="w-full h-full object-contain" />
      </div>
      <div className="w-12 sm:w-24 lg:w-[7.5rem] h-24 sm:h-48 lg:h-[15rem]">
        <img src={rightImg} alt="right-heart" draggable={false} className="w-full h-full object-contain" />
      </div>
    </div>
  );
}
