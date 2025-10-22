import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Toolbar } from "@/components/Toolbar";
import { DiagramCanvas } from "@/components/DiagramCanvas";
import { DownloadDialog } from "@/components/DownloadDialog";
import type { Component, Connection, ComponentTemplate } from "@shared/schema";

export type Tool = "select" | "draw" | "delete";

interface HistoryState {
  components: Component[];
  connections: Connection[];
}

export default function DiagramMaker() {
  const [currentTool, setCurrentTool] = useState<Tool>("select");
  const [components, setComponents] = useState<Component[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedColor, setSelectedColor] = useState("#ef4444");
  const [selectedConnection, setSelectedConnection] = useState<string | null>(null);
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const [undoStack, setUndoStack] = useState<HistoryState[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryState[]>([]);
  const isUndoRedoAction = useRef(false);

  const { data: templates = [] } = useQuery<ComponentTemplate[]>({
    queryKey: ["/api/templates"],
  });

  const saveToHistory = useCallback(() => {
    setUndoStack(prev => [...prev, { 
      components: structuredClone(components), 
      connections: structuredClone(connections) 
    }]);
    if (!isUndoRedoAction.current) {
      setRedoStack([]);
    }
  }, [components, connections]);

  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    
    isUndoRedoAction.current = true;
    const previousState = undoStack[undoStack.length - 1];
    const newUndoStack = undoStack.slice(0, -1);
    
    setRedoStack(prev => [...prev, { 
      components: structuredClone(components), 
      connections: structuredClone(connections) 
    }]);
    setUndoStack(newUndoStack);
    setComponents(structuredClone(previousState.components));
    setConnections(structuredClone(previousState.connections));
    
    setTimeout(() => {
      isUndoRedoAction.current = false;
    }, 0);
  }, [undoStack, components, connections]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    
    isUndoRedoAction.current = true;
    const nextState = redoStack[redoStack.length - 1];
    const newRedoStack = redoStack.slice(0, -1);
    
    setUndoStack(prev => [...prev, { 
      components: structuredClone(components), 
      connections: structuredClone(connections) 
    }]);
    setRedoStack(newRedoStack);
    setComponents(structuredClone(nextState.components));
    setConnections(structuredClone(nextState.connections));
    
    setTimeout(() => {
      isUndoRedoAction.current = false;
    }, 0);
  }, [redoStack, components, connections]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  useEffect(() => {
    if (selectedConnection) {
      const connection = connections.find(c => c.id === selectedConnection);
      if (connection) {
        setSelectedColor(connection.color);
      } else {
        setSelectedConnection(null);
      }
    }
  }, [selectedConnection, connections]);

  const addComponent = (template: ComponentTemplate, x: number, y: number) => {
    if (!isUndoRedoAction.current) {
      saveToHistory();
    }
    const newComponent: Component = {
      id: `component-${Date.now()}-${Math.random()}`,
      name: template.name,
      imageUrl: template.imageUrl,
      x,
      y,
      width: 120,
      height: 120,
      rotation: 0,
    };
    setComponents([...components, newComponent]);
  };

  const handleTouchDrop = () => {
    // This callback exists to trigger the useEffect in DiagramCanvas
    // The actual touch drop handling is done via global handler
  };

  const updateComponent = (id: string, updates: Partial<Component>) => {
    if (!isUndoRedoAction.current) {
      saveToHistory();
    }
    setComponents(components.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteComponent = (id: string) => {
    if (!isUndoRedoAction.current) {
      saveToHistory();
    }
    setComponents(components.filter(c => c.id !== id));
    setConnections(connections.filter(conn => {
      for (const point of conn.points) {
        const attachedComp = components.find(c => 
          Math.abs(c.x + c.width / 2 - point.x) < 10 && 
          Math.abs(c.y + c.height / 2 - point.y) < 10
        );
        if (attachedComp?.id === id) return false;
      }
      return true;
    }));
  };

  const addConnection = (connection: Connection) => {
    if (!isUndoRedoAction.current) {
      saveToHistory();
    }
    setConnections([...connections, connection]);
  };

  const updateConnection = (id: string, updates: Partial<Connection>) => {
    if (!isUndoRedoAction.current) {
      saveToHistory();
    }
    setConnections(connections.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteConnection = (id: string) => {
    if (!isUndoRedoAction.current) {
      saveToHistory();
    }
    setConnections(connections.filter(c => c.id !== id));
  };

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    if (selectedConnection) {
      updateConnection(selectedConnection, { color });
    }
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
            onColorChange={handleColorChange}
            selectedConnection={selectedConnection}
            onDownload={() => setDownloadDialogOpen(true)}
            onUndo={undo}
            onRedo={redo}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
          />
          
          <DiagramCanvas
            ref={canvasRef}
            components={components}
            connections={connections}
            currentTool={currentTool}
            selectedColor={selectedColor}
            selectedConnection={selectedConnection}
            onSelectedConnectionChange={setSelectedConnection}
            onAddComponent={addComponent}
            onUpdateComponent={updateComponent}
            onDeleteComponent={deleteComponent}
            onAddConnection={addConnection}
            onUpdateConnection={updateConnection}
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
