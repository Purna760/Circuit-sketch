import { forwardRef, useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Minus, Maximize2, RotateCw, RotateCcw } from "lucide-react";
import type { Component, Connection, ComponentTemplate, Point } from "@shared/schema";
import type { Tool } from "@/pages/DiagramMaker";

interface DiagramCanvasProps {
  components: Component[];
  connections: Connection[];
  currentTool: Tool;
  selectedColor: string;
  templates: ComponentTemplate[];
  selectedConnection: string | null;
  onSelectedConnectionChange: (id: string | null) => void;
  onAddComponent: (template: ComponentTemplate, x: number, y: number) => void;
  onUpdateComponent: (id: string, updates: Partial<Component>) => void;
  onDeleteComponent: (id: string) => void;
  onAddConnection: (connection: Connection) => void;
  onUpdateConnection: (id: string, updates: Partial<Connection>) => void;
  onDeleteConnection: (id: string) => void;
  onTouchDropTemplate?: (template: ComponentTemplate, clientX: number, clientY: number) => void;
}

export const DiagramCanvas = forwardRef<HTMLDivElement, DiagramCanvasProps>(
  (
    {
      components,
      connections,
      currentTool,
      selectedColor,
      templates,
      selectedConnection,
      onSelectedConnectionChange,
      onAddComponent,
      onUpdateComponent,
      onDeleteComponent,
      onAddConnection,
      onUpdateConnection,
      onDeleteConnection,
      onTouchDropTemplate,
    },
    ref
  ) => {
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const [draggingComponent, setDraggingComponent] = useState<string | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
    const [drawingLine, setDrawingLine] = useState<Point[]>([]);
    const [currentMousePos, setCurrentMousePos] = useState({ x: 0, y: 0 });
    const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null);

    const handleZoomIn = () => setZoom(Math.min(zoom + 0.1, 2));
    const handleZoomOut = () => setZoom(Math.max(zoom - 0.1, 0.5));
    const handleZoomReset = () => {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      const data = e.dataTransfer.getData("application/json");
      if (!data) return;

      const template: ComponentTemplate = JSON.parse(data);
      const rect = ref && 'current' in ref ? ref.current?.getBoundingClientRect() : null;
      if (!rect) return;

      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;

      onAddComponent(template, x, y);
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      if (e.button === 1 || (e.button === 0 && e.altKey)) {
        setIsPanning(true);
        setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        return;
      }

      const rect = ref && 'current' in ref ? ref.current?.getBoundingClientRect() : null;
      if (!rect) return;

      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;

      if (currentTool === "draw") {
        if (drawingLine.length === 0) {
          setDrawingLine([{ x, y }]);
        } else {
          setDrawingLine([...drawingLine, { x, y }]);
        }
        return;
      }

      const clickedComponent = components.findLast(
        (comp) =>
          x >= comp.x &&
          x <= comp.x + comp.width &&
          y >= comp.y &&
          y <= comp.y + comp.height
      );

      if (clickedComponent) {
        if (currentTool === "delete") {
          onDeleteComponent(clickedComponent.id);
        } else {
          setDraggingComponent(clickedComponent.id);
          setSelectedComponent(clickedComponent.id);
          onSelectedConnectionChange(null);
          setDragOffset({
            x: x - clickedComponent.x,
            y: y - clickedComponent.y,
          });
        }
      } else {
        setSelectedComponent(null);
        
        if (currentTool === "select") {
          const clickedConnection = connections.find((conn) => {
            for (let i = 0; i < conn.points.length - 1; i++) {
              const distance = distanceToLine(
                x, y,
                conn.points[i].x, conn.points[i].y,
                conn.points[i + 1].x, conn.points[i + 1].y
              );
              if (distance < 10 / zoom) return true;
            }
            return false;
          });

          if (clickedConnection) {
            onSelectedConnectionChange(clickedConnection.id);
          } else {
            onSelectedConnectionChange(null);
          }
        }
      }

      if (currentTool === "delete") {
        const clickedConnection = connections.find((conn) => {
          for (let i = 0; i < conn.points.length - 1; i++) {
            const distance = distanceToLine(
              x, y,
              conn.points[i].x, conn.points[i].y,
              conn.points[i + 1].x, conn.points[i + 1].y
            );
            if (distance < 10 / zoom) return true;
          }
          return false;
        });

        if (clickedConnection) {
          onDeleteConnection(clickedConnection.id);
        }
      }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
      const rect = ref && 'current' in ref ? ref.current?.getBoundingClientRect() : null;
      if (!rect) return;

      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;
      setCurrentMousePos({ x, y });

      if (isPanning) {
        setPan({
          x: e.clientX - panStart.x,
          y: e.clientY - panStart.y,
        });
        return;
      }

      if (draggingComponent && currentTool === "select") {
        onUpdateComponent(draggingComponent, {
          x: x - dragOffset.x,
          y: y - dragOffset.y,
        });
      }
    };

    const handleMouseUp = () => {
      setIsPanning(false);
      setDraggingComponent(null);
    };

    const handleDoubleClick = (e: React.MouseEvent) => {
      if (currentTool !== "draw" || drawingLine.length < 1) return;

      const rect = ref && 'current' in ref ? ref.current?.getBoundingClientRect() : null;
      if (!rect) return;

      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;

      const finalPoints = [...drawingLine, { x, y }];
      
      if (finalPoints.length >= 2) {
        const newConnection: Connection = {
          id: `connection-${Date.now()}`,
          points: finalPoints,
          color: selectedColor,
        };
        onAddConnection(newConnection);
      }
      setDrawingLine([]);
    };

    const getTouchDistance = (touches: React.TouchList) => {
      if (touches.length < 2) return null;
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        const distance = getTouchDistance(e.touches);
        setLastTouchDistance(distance);
        setIsPanning(false);
        setDraggingComponent(null);
        return;
      }

      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const rect = ref && 'current' in ref ? ref.current?.getBoundingClientRect() : null;
        if (!rect) return;

        const x = (touch.clientX - rect.left - pan.x) / zoom;
        const y = (touch.clientY - rect.top - pan.y) / zoom;

        if (currentTool === "draw") {
          if (drawingLine.length === 0) {
            setDrawingLine([{ x, y }]);
          } else {
            setDrawingLine([...drawingLine, { x, y }]);
          }
          return;
        }

        const clickedComponent = components.findLast(
          (comp) =>
            x >= comp.x &&
            x <= comp.x + comp.width &&
            y >= comp.y &&
            y <= comp.y + comp.height
        );

        if (clickedComponent) {
          if (currentTool === "delete") {
            onDeleteComponent(clickedComponent.id);
          } else {
            setDraggingComponent(clickedComponent.id);
            setSelectedComponent(clickedComponent.id);
            onSelectedConnectionChange(null);
            setDragOffset({
              x: x - clickedComponent.x,
              y: y - clickedComponent.y,
            });
          }
        } else {
          setSelectedComponent(null);
          
          if (currentTool === "select") {
            const clickedConnection = connections.find((conn) => {
              for (let i = 0; i < conn.points.length - 1; i++) {
                const distance = distanceToLine(
                  x, y,
                  conn.points[i].x, conn.points[i].y,
                  conn.points[i + 1].x, conn.points[i + 1].y
                );
                if (distance < 10 / zoom) return true;
              }
              return false;
            });

            if (clickedConnection) {
              onSelectedConnectionChange(clickedConnection.id);
            } else {
              onSelectedConnectionChange(null);
            }
          }
          
          setIsPanning(true);
          setPanStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
        }

        if (currentTool === "delete") {
          const clickedConnection = connections.find((conn) => {
            for (let i = 0; i < conn.points.length - 1; i++) {
              const distance = distanceToLine(
                x, y,
                conn.points[i].x, conn.points[i].y,
                conn.points[i + 1].x, conn.points[i + 1].y
              );
              if (distance < 10 / zoom) return true;
            }
            return false;
          });

          if (clickedConnection) {
            onDeleteConnection(clickedConnection.id);
          }
        }
      }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const distance = getTouchDistance(e.touches);
        if (distance && lastTouchDistance) {
          const scale = distance / lastTouchDistance;
          const newZoom = Math.max(0.5, Math.min(2, zoom * scale));
          setZoom(newZoom);
          setLastTouchDistance(distance);
        }
        return;
      }

      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const rect = ref && 'current' in ref ? ref.current?.getBoundingClientRect() : null;
        if (!rect) return;

        const x = (touch.clientX - rect.left - pan.x) / zoom;
        const y = (touch.clientY - rect.top - pan.y) / zoom;
        setCurrentMousePos({ x, y });

        if (isPanning) {
          e.preventDefault();
          setPan({
            x: touch.clientX - panStart.x,
            y: touch.clientY - panStart.y,
          });
          return;
        }

        if (draggingComponent && currentTool === "select") {
          e.preventDefault();
          onUpdateComponent(draggingComponent, {
            x: x - dragOffset.x,
            y: y - dragOffset.y,
          });
        }
      }
    };

    const handleTouchEnd = () => {
      setIsPanning(false);
      setDraggingComponent(null);
      setLastTouchDistance(null);
    };

    const distanceToLine = (
      px: number,
      py: number,
      x1: number,
      y1: number,
      x2: number,
      y2: number
    ) => {
      const A = px - x1;
      const B = py - y1;
      const C = x2 - x1;
      const D = y2 - y1;

      const dot = A * C + B * D;
      const lenSq = C * C + D * D;
      let param = -1;
      if (lenSq !== 0) param = dot / lenSq;

      let xx, yy;

      if (param < 0) {
        xx = x1;
        yy = y1;
      } else if (param > 1) {
        xx = x2;
        yy = y2;
      } else {
        xx = x1 + param * C;
        yy = y1 + param * D;
      }

      const dx = px - xx;
      const dy = py - yy;
      return Math.sqrt(dx * dx + dy * dy);
    };

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setDrawingLine([]);
          setSelectedComponent(null);
          onSelectedConnectionChange(null);
        }
        if (e.key === "Delete" && selectedComponent) {
          onDeleteComponent(selectedComponent);
          setSelectedComponent(null);
        }
        if (e.key === "Delete" && selectedConnection) {
          onDeleteConnection(selectedConnection);
          onSelectedConnectionChange(null);
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedComponent, selectedConnection, onDeleteComponent, onDeleteConnection, onSelectedConnectionChange]);

    useEffect(() => {
      if (!onTouchDropTemplate) return;

      const handleTouchDrop = (template: ComponentTemplate, clientX: number, clientY: number) => {
        const rect = ref && 'current' in ref ? ref.current?.getBoundingClientRect() : null;
        if (!rect) return;

        const x = (clientX - rect.left - pan.x) / zoom;
        const y = (clientY - rect.top - pan.y) / zoom;

        onAddComponent(template, x, y);
      };

      (window as any).__canvasTouchDropHandler = handleTouchDrop;
      
      return () => {
        delete (window as any).__canvasTouchDropHandler;
      };
    }, [onTouchDropTemplate, onAddComponent, pan, zoom]);

    return (
      <div className="relative flex-1 bg-background overflow-hidden">
        <div
          ref={ref}
          className="h-full w-full cursor-crosshair"
          style={{
            backgroundImage: `radial-gradient(circle, hsl(var(--border)) 1px, transparent 1px)`,
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`,
          }}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onDoubleClick={handleDoubleClick}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          data-testid="canvas-workspace"
        >
          <svg
            className="absolute inset-0"
            style={{
              width: "100%",
              height: "100%",
              pointerEvents: currentTool === "draw" ? "auto" : "none",
              zIndex: 10,
            }}
          >
            {connections.map((conn) => {
              const points = conn.points
                .map((p) => `${p.x * zoom + pan.x},${p.y * zoom + pan.y}`)
                .join(" ");
              const isSelected = selectedConnection === conn.id;
              
              return (
                <g key={conn.id}>
                  {isSelected && (
                    <polyline
                      points={points}
                      stroke="hsl(var(--primary))"
                      strokeWidth={8 * zoom}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                      opacity="0.3"
                      style={{ pointerEvents: "none" }}
                      data-testid={`connection-highlight-${conn.id}`}
                    />
                  )}
                  <polyline
                    points={points}
                    stroke={conn.color}
                    strokeWidth={3 * zoom}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    className={currentTool === "delete" ? "pointer-events-auto cursor-pointer" : ""}
                    style={{ pointerEvents: currentTool === "delete" ? "auto" : "none" }}
                    data-testid={`connection-${conn.id}`}
                  />
                </g>
              );
            })}

            {drawingLine.length > 0 && (
              <>
                {drawingLine.length > 1 && (
                  <polyline
                    points={drawingLine
                      .map((p) => `${p.x * zoom + pan.x},${p.y * zoom + pan.y}`)
                      .join(" ")}
                    stroke={selectedColor}
                    strokeWidth={3 * zoom}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    style={{ pointerEvents: "none" }}
                    data-exclude-from-export
                  />
                )}
                <line
                  x1={drawingLine[drawingLine.length - 1].x * zoom + pan.x}
                  y1={drawingLine[drawingLine.length - 1].y * zoom + pan.y}
                  x2={currentMousePos.x * zoom + pan.x}
                  y2={currentMousePos.y * zoom + pan.y}
                  stroke={selectedColor}
                  strokeWidth={3 * zoom}
                  strokeDasharray="5,5"
                  strokeLinecap="round"
                  style={{ pointerEvents: "none" }}
                  data-testid="line-preview"
                  data-exclude-from-export
                />
              </>
            )}
          </svg>

          {components.map((comp) => {
            const rotation = comp.rotation || 0;
            const scaleFactor = draggingComponent === comp.id ? 1.05 : 1;
            
            return (
              <div
                key={comp.id}
                style={{
                  position: "absolute",
                  left: `${comp.x * zoom + pan.x}px`,
                  top: `${comp.y * zoom + pan.y}px`,
                  width: `${comp.width * zoom}px`,
                  height: `${comp.height * zoom}px`,
                  transform: `rotate(${rotation}deg) scale(${scaleFactor})`,
                  transformOrigin: "center center",
                  transition: draggingComponent === comp.id ? "none" : "transform 0.1s",
                  pointerEvents: currentTool === "draw" ? "none" : "auto",
                }}
                className={`rounded-lg border-2 bg-card shadow-md overflow-visible ${
                  selectedComponent === comp.id
                    ? "border-primary ring-2 ring-primary"
                    : "border-border"
                } ${currentTool === "delete" ? "cursor-not-allowed" : "cursor-move"}`}
                data-testid={`component-${comp.id}`}
              >
                <img
                  src={comp.imageUrl}
                  alt={comp.name}
                  className="w-full h-full object-contain p-2 pointer-events-none"
                  draggable={false}
                />
              </div>
            );
          })}

          {components.map((comp) => {
            const rotation = comp.rotation || 0;
            if (selectedComponent !== comp.id || currentTool !== "select") return null;
            
            return (
              <>
                <div
                  key={`resize-top-${comp.id}`}
                  className="absolute w-4 h-4 bg-primary rounded-bl cursor-nwse-resize"
                  style={{ 
                    left: `${(comp.x + comp.width) * zoom + pan.x}px`,
                    top: `${comp.y * zoom + pan.y}px`,
                    transform: `rotate(${-rotation}deg) scale(${1 / zoom})`, 
                    transformOrigin: "top right", 
                    pointerEvents: "auto" 
                  }}
                  data-exclude-from-export
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    const startX = e.clientX;
                    const startY = e.clientY;
                    const startWidth = comp.width;
                    const startHeight = comp.height;

                    const handleMouseMove = (moveE: MouseEvent) => {
                      const deltaX = (moveE.clientX - startX) / zoom;
                      const deltaY = (moveE.clientY - startY) / zoom;
                      const newWidth = Math.max(50, startWidth + deltaX);
                      const newHeight = Math.max(50, startHeight + deltaY);
                      onUpdateComponent(comp.id, { width: newWidth, height: newHeight });
                    };

                    const handleMouseUp = () => {
                      document.removeEventListener("mousemove", handleMouseMove);
                      document.removeEventListener("mouseup", handleMouseUp);
                    };

                    document.addEventListener("mousemove", handleMouseMove);
                    document.addEventListener("mouseup", handleMouseUp);
                  }}
                  data-testid={`resize-handle-${comp.id}`}
                />
                <div
                  key={`resize-bottom-${comp.id}`}
                  className="absolute w-4 h-4 bg-primary rounded-tl cursor-nwse-resize"
                  style={{ 
                    left: `${(comp.x + comp.width) * zoom + pan.x}px`,
                    top: `${(comp.y + comp.height) * zoom + pan.y}px`,
                    transform: `rotate(${-rotation}deg) scale(${1 / zoom})`, 
                    transformOrigin: "bottom right", 
                    pointerEvents: "auto" 
                  }}
                  data-exclude-from-export
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    const startX = e.clientX;
                    const startY = e.clientY;
                    const startWidth = comp.width;
                    const startHeight = comp.height;

                    const handleMouseMove = (moveE: MouseEvent) => {
                      const deltaX = (moveE.clientX - startX) / zoom;
                      const deltaY = (moveE.clientY - startY) / zoom;
                      const newWidth = Math.max(50, startWidth + deltaX);
                      const newHeight = Math.max(50, startHeight + deltaY);
                      onUpdateComponent(comp.id, { width: newWidth, height: newHeight });
                    };

                    const handleMouseUp = () => {
                      document.removeEventListener("mousemove", handleMouseMove);
                      document.removeEventListener("mouseup", handleMouseUp);
                    };

                    document.addEventListener("mousemove", handleMouseMove);
                    document.addEventListener("mouseup", handleMouseUp);
                  }}
                  data-testid={`resize-handle-bottom-${comp.id}`}
                />
                <div
                  key={`controls-${comp.id}`}
                  className="flex gap-1"
                  style={{
                    position: "absolute",
                    left: `${(comp.x + comp.width / 2 - 70 / zoom) * zoom + pan.x}px`,
                    top: `${(comp.y + comp.height / 2) * zoom + pan.y}px`,
                    transform: `translate(0, -50%) scale(${1 / zoom})`,
                    transformOrigin: "left center",
                    pointerEvents: "auto",
                    zIndex: 20,
                  }}
                  data-exclude-from-export
                >
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateComponent(comp.id, { rotation: (rotation - 90) % 360 });
                    }}
                    data-testid={`button-rotate-ccw-${comp.id}`}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateComponent(comp.id, { rotation: (rotation + 90) % 360 });
                    }}
                    data-testid={`button-rotate-cw-${comp.id}`}
                  >
                    <RotateCw className="h-4 w-4" />
                  </Button>
                </div>
              </>
            );
          })}
        </div>

        <div className="absolute bottom-4 right-4 flex flex-col gap-2" data-exclude-from-export>
          <Button
            variant="secondary"
            size="icon"
            onClick={handleZoomIn}
            data-testid="button-zoom-in"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={handleZoomReset}
            data-testid="button-zoom-reset"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={handleZoomOut}
            data-testid="button-zoom-out"
          >
            <Minus className="h-4 w-4" />
          </Button>
        </div>

        <div className="absolute bottom-4 left-4 rounded-lg bg-card/90 backdrop-blur px-3 py-1.5 text-xs font-mono text-muted-foreground border" data-exclude-from-export>
          {Math.round(currentMousePos.x)}, {Math.round(currentMousePos.y)} | {Math.round(zoom * 100)}%
        </div>
      </div>
    );
  }
);

DiagramCanvas.displayName = "DiagramCanvas";
