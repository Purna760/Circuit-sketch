import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { ComponentLibrary } from "./ComponentLibrary";
import type { ComponentTemplate } from "@shared/schema";

interface AppSidebarProps {
  onSelectTemplate?: (template: ComponentTemplate) => void;
}

export function AppSidebar({ onSelectTemplate }: AppSidebarProps) {
  return (
    <Sidebar>
      <SidebarHeader className="border-b">
        <div className="px-4 py-3">
          <h2 className="text-sm font-semibold">Component Library</h2>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <ComponentLibrary onSelectTemplate={onSelectTemplate} />
      </SidebarContent>
    </Sidebar>
  );
}
