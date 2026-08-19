import { NavLink } from "@/components/NavLink";
import { Volume2, Camera, Mic } from "lucide-react";

const items = [
  { to: "/speech", label: "Speech", icon: Volume2 },
  { to: "/translate/image", label: "Translate Image", icon: Camera },
  { to: "/translate/audio", label: "Translate Audio", icon: Mic },
];


export default function Taskbar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-2xl items-stretch justify-around px-2 py-2">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/speech"}
            className="flex flex-1 flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            activeClassName="bg-primary/10 text-primary"
          >
            <Icon className="h-5 w-5" />
            <span className="text-[11px] leading-none text-center">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
