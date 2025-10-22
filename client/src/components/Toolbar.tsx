import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MousePointer2, 
  Pencil, 
  Trash2, 
  Download,
  Zap,
  Undo2,
  Redo2
} from "lucide-react";
import { ColorPicker } from "./ColorPicker";
import type { Tool } from "@/pages/DiagramMaker";

interface ToolbarProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
  selectedColor: string;
  onColorChange: (color: string) => void;
  selectedConnection: string | null;
  onDownload: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

export function Toolbar({
  currentTool,
  onToolChange,
  selectedColor,
  onColorChange,
  selectedConnection,
  onDownload,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
}: ToolbarProps) {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold">Circuit Diagram Maker</h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onUndo && onRedo && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={onUndo}
              disabled={!canUndo}
              data-testid="button-undo"
              className="gap-2"
            >
              <Undo2 className="h-4 w-4" />
              <span className="hidden sm:inline">Undo</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={onRedo}
              disabled={!canRedo}
              data-testid="button-redo"
              className="gap-2"
            >
              <Redo2 className="h-4 w-4" />
              <span className="hidden sm:inline">Redo</span>
            </Button>

            <div className="mx-2 h-6 w-px bg-border" />
          </>
        )}

        <Button
          variant={currentTool === "select" ? "default" : "ghost"}
          size="sm"
          onClick={() => onToolChange("select")}
          data-testid="button-tool-select"
          className="gap-2"
        >
          <MousePointer2 className="h-4 w-4" />
          <span className="hidden sm:inline">Select</span>
        </Button>

        <Button
          variant={currentTool === "draw" ? "default" : "ghost"}
          size="sm"
          onClick={() => onToolChange("draw")}
          data-testid="button-tool-draw"
          className="gap-2"
        >
          <Pencil className="h-4 w-4" />
          <span className="hidden sm:inline">Draw Line</span>
        </Button>

        {(currentTool === "draw" || selectedConnection) && (
          <ColorPicker
            selectedColor={selectedColor}
            onColorChange={onColorChange}
          />
        )}

        <Button
          variant={currentTool === "delete" ? "destructive" : "ghost"}
          size="sm"
          onClick={() => onToolChange("delete")}
          data-testid="button-tool-delete"
          className="gap-2"
        >
          <Trash2 className="h-4 w-4" />
          <span className="hidden sm:inline">Delete</span>
        </Button>

        <div className="mx-2 h-6 w-px bg-border" />

        <Button
          variant="default"
          size="sm"
          onClick={onDownload}
          data-testid="button-download"
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Download</span>
        </Button>
      </div>

      {currentTool === "draw" && (
        <Badge variant="secondary" className="absolute left-1/2 top-16 -translate-x-1/2" data-testid="badge-draw-mode">
          <div className="mr-1.5 h-2 w-2 rounded-full bg-chart-2" />
          Line Drawing Mode Active
        </Badge>
      )}
      
      {selectedConnection && currentTool === "select" && (
        <Badge variant="secondary" className="absolute left-1/2 top-16 -translate-x-1/2" data-testid="badge-line-selected">
          <div className="mr-1.5 h-2 w-2 rounded-full bg-primary" />
          Line Selected - Change Color
        </Badge>
      )}
    </header>
  );
}
