import { MapPin } from 'lucide-react';
import { DropdownSelect } from '../../../components/ui/DropdownSelect/DropdownSelect';

const STATES = [
  ['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'],
  ['BA', 'Bahia'], ['CE', 'Ceará'], ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'], ['MA', 'Maranhão'], ['MT', 'Mato Grosso'], ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'], ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'],
  ['PE', 'Pernambuco'], ['PI', 'Piauí'], ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'], ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'], ['SE', 'Sergipe'], ['TO', 'Tocantins'],
] as const;

export function StateFilter({
  value,
  onChange,
  label = "Filtrar por estado",
  className = "mb-5",
  compact = false,
}: {
  value: string;
  onChange: (uf: string) => void;
  label?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={`${className} flex max-w-sm flex-col ${compact ? "gap-1.5" : "gap-2"} text-xs font-semibold text-ink-600`}>
      <span className="flex items-center gap-1.5">
        <MapPin size={13} className="text-ink-400" />
        {label}
      </span>
      <DropdownSelect value={value} label={label} onChange={onChange}
        options={[{ value: "", label: "Todos os estados" }, ...STATES.map(([uf, name]) => ({ value: uf, label: `${name} (${uf})` }))]} />
    </div>
  );
}
