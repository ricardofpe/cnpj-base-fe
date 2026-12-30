import { ExternalLink, Globe, MapPin, Share2 } from "lucide-react";
import { channelLabels, presenceLabels, type Presence, type PresenceChannel } from "../../services/digitalPresence.service";

const channelIcons: Partial<Record<PresenceChannel, typeof Globe>> = {
  SITE: Globe,
  INSTAGRAM: Share2,
  FACEBOOK: Share2,
  TIKTOK: Share2,
  LINKEDIN: Share2,
  MAPS: MapPin,
  SOCIAL: Share2,
};

export function PresenceBadge({ presence, loading }: { presence?: Presence; loading?: boolean }) {
  if (loading) {
    return <span role="status" aria-label="Buscando site e redes sociais" className="skeleton inline-block h-5 w-20 rounded-md" />;
  }
  const links = { ...presence?.channels };
  if (!Object.keys(links).length && presence?.url) {
    let channel: PresenceChannel = presence.status === "SITE" ? "SITE" : presence.status === "MAPS" ? "MAPS" : "SOCIAL";
    try {
      const host = new URL(presence.url).hostname.toLowerCase().replace(/^www\./, "");
      for (const [domain, key] of [["instagram.com", "INSTAGRAM"], ["facebook.com", "FACEBOOK"], ["tiktok.com", "TIKTOK"], ["linkedin.com", "LINKEDIN"]] as const) {
        if (host === domain || host.endsWith(`.${domain}`)) { channel = key; break; }
      }
    } catch {   }
    links[channel] = presence.url;
  }

  const entries = (Object.entries(channelLabels) as Array<[PresenceChannel, string]>).filter(([key]) => links[key]);

  if (!entries.length) {
    const status = presence?.status || "UNVERIFIED";
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-ink-200 bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-ink-500">
        <Globe size={10} />
        {presenceLabels[status]}
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap gap-1">
      {entries.map(([key, label]) => {
        const Icon = channelIcons[key] || Globe;
        return (
          <a
            key={key}
            href={links[key]}
            target="_blank"
            rel="noreferrer"
            title="Abrir canal registrado"
            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors border-brand-300/40 bg-brand-100 text-brand-700 hover:bg-brand-200`}
          >
            <Icon size={10} />
            {label}
            <ExternalLink size={9} />
          </a>
        );
      })}
    </span>
  );
}
