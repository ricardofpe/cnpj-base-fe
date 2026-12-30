import { Workflow } from "lucide-react";
import { DropdownSelect } from "../../../components/ui/DropdownSelect/DropdownSelect";
import { stages, type Stage } from "../../../lib/prospecting";

const options = stages.map(([value, label]) => ({ value, label }));

export function BoardStageSelect({ value, disabled, onChange }: {
  value: Stage; disabled: boolean; onChange: (stage: Stage) => void;
}) {
  return <DropdownSelect value={value} options={options} disabled={disabled} compact label="Mover para etapa"
    triggerLabel="Mover" icon={<Workflow size={13} />} onChange={next => onChange(next as Stage)} />;
}
