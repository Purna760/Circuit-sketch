import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Toolbar } from "@/components/Toolbar";
import { DiagramCanvas } from "@/components/DiagramCanvas";
import { DownloadDialog } from "@/components/DownloadDialog";
import type { Component, Connection, ComponentTemplate } from "@shared/schema";

export type Tool = "select" | "draw" | "delete";

export default function DiagramMaker() {
  const [currentTool, setCurrentTool] = useState<Tool>("select");
  const [components, setComponents] = useState<Component[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedColor, setSelectedColor] = useState("#ef4444");
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const { data: templates = [] } = useQuery<ComponentTemplate[]>({
    queryKey: ["/api/templates"],
  });

  const addComponent = (template: ComponentTemplate, x: number, y: number) => {
    const newComponent: Component = {
      id: `component-${Date.now()}-${Math.random()}`,
      name: template.name,
      imageUrl: template.imageUrl,
      x,
      y,
      width: 120,
      height: 120,
    };
    setComponents([...components, newComponent]);
  };

  const handleTouchDrop = () => {
    // This callback exists to trigger the useEffect in DiagramCanvas
    // The actual touch drop handling is done via global handler
  };

  const updateComponent = (id: string, updates: Partial<Component>) => {
    setComponents(components.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteComponent = (id: string) => {
    setComponents(components.filter(c => c.id !== id));
    setConnections(connections.filter(conn => {
      const fromComp = components.find(c => 
        Math.abs(c.x + c.width / 2 - conn.fromX) < 10 && 
        Math.abs(c.y + c.height / 2 - conn.fromY) < 10
      );
      const toComp = components.find(c => 
        Math.abs(c.x + c.width / 2 - conn.toX) < 10 && 
        Math.abs(c.y + c.height / 2 - conn.toY) < 10
      );
      return fromComp?.id !== id && toComp?.id !== id;
    }));
  };

  const addConnection = (connection: Connection) => {
    setConnections([...connections, connection]);
  };

  const deleteConnection = (id: string) => {
    setConnections(connections.filter(c => c.id !== id));
  };

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        
        <div className="flex flex-1 flex-col overflow-hidden">
          <Toolbar
            currentTool={currentTool}
            onToolChange={setCurrentTool}
            selectedColor={selectedColor}
            onColorChange={setSelectedColor}
            onDownload={() => setDownloadDialogOpen(true)}
          />
          
          <DiagramCanvas
            ref={canvasRef}
            components={components}
            connections={connections}
            currentTool={currentTool}
            selectedColor={selectedColor}
            onAddComponent={addComponent}
            onUpdateComponent={updateComponent}
            onDeleteComponent={deleteComponent}
            onAddConnection={addConnection}
            onDeleteConnection={deleteConnection}
            onTouchDropTemplate={handleTouchDrop}
            templates={templates}
          />
        </div>

        <DownloadDialog
          open={downloadDialogOpen}
          onOpenChange={setDownloadDialogOpen}
          canvasRef={canvasRef}
        />
      </div>
    </SidebarProvider>
  );
}
