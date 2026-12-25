import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type Props = {
  id: string;
  label: string;
  children: React.ReactNode;
};

export function SortableRow({ id, label, children }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <tr
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        position: "relative",
        zIndex: isDragging ? 1 : undefined,
        background: isDragging ? "#f6f6f6" : undefined,
        boxShadow: isDragging ? "0 4px 12px rgba(0,0,0,0.12)" : undefined,
      }}
    >
      <td style={{ padding: 4, width: 28 }}>
        <button
          type="button"
          className="sn-handle"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={label}
          style={{
            cursor: isDragging ? "grabbing" : "grab",
            touchAction: "none",
            border: "none",
            background: "transparent",
            padding: 4,
            fontSize: 18,
            lineHeight: 1,
            color: "#8a8a8a",
            borderRadius: 6,
          }}
        >
          ⠿
        </button>
      </td>
      {children}
    </tr>
  );
}
