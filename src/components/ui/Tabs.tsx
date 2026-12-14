import { Chip } from "./Chip";

export function Tabs({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Chip
          key={item.id}
          active={value === item.id}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </Chip>
      ))}
    </div>
  );
}
