import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function EmptyPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="grid min-h-[45vh] place-items-center">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          404
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink-900">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-500">{description}</p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900"
        >
          <ArrowLeft size={16} />
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
