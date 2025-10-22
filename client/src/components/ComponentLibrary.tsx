import { useRef, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Image as ImageIcon, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ComponentTemplate } from "@shared/schema";

interface ComponentLibraryProps {
  onSelectTemplate?: (template: ComponentTemplate) => void;
}

export function ComponentLibrary({ onSelectTemplate }: ComponentLibraryProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [touchDragging, setTouchDragging] = useState<ComponentTemplate | null>(null);

  // Fetch templates from backend
  const { data: templates = [], isLoading } = useQuery<ComponentTemplate[]>({
    queryKey: ["/api/templates"],
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");
      return response.json();
    },
    onSuccess: async (data, file) => {
      // Create template in backend
      const template = {
        name: file.name.replace(/\.[^/.]+$/, ""),
        imageUrl: data.url,
      };

      await apiRequest("POST", "/api/templates", template);
      await queryClient.invalidateQueries({ queryKey: ["/api/templates"] });

      toast({
        title: "Component uploaded",
        description: "Your component has been added to the library",
      });
    },
    onError: () => {
      toast({
        title: "Upload failed",
        description: "Failed to upload component image",
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/templates/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Component deleted",
        description: "Component removed from library",
      });
    },
    onError: () => {
      toast({
        title: "Delete failed",
        description: "Failed to delete component",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const imageFiles: File[] = [];
    const invalidFiles: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith("image/")) {
        imageFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    }

    if (invalidFiles.length > 0) {
      toast({
        title: "Invalid file types",
        description: `${invalidFiles.length} file(s) skipped - only images are allowed`,
        variant: "destructive",
      });
    }

    if (imageFiles.length > 0) {
      for (const file of imageFiles) {
        uploadMutation.mutate(file);
      }

      toast({
        title: "Uploading components",
        description: `Uploading ${imageFiles.length} image(s)...`,
      });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDragStart = (e: React.DragEvent, template: ComponentTemplate) => {
    e.dataTransfer.setData("application/json", JSON.stringify(template));
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleTouchStart = (e: React.TouchEvent, template: ComponentTemplate) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) {
      return;
    }
    
    setTouchDragging(template);
    const touch = e.touches[0];
    const templateCard = target.closest('[data-testid^="component-template-"]') as HTMLElement;
    if (!templateCard) return;
    
    const dragImage = templateCard.cloneNode(true) as HTMLElement;
    dragImage.style.position = 'fixed';
    dragImage.style.top = `${touch.clientY - 30}px`;
    dragImage.style.left = `${touch.clientX - 30}px`;
    dragImage.style.opacity = '0.8';
    dragImage.style.pointerEvents = 'none';
    dragImage.style.zIndex = '9999';
    dragImage.id = 'touch-drag-preview';
    document.body.appendChild(dragImage);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchDragging) return;
    e.preventDefault();
    const touch = e.touches[0];
    const dragImage = document.getElementById('touch-drag-preview');
    if (dragImage) {
      dragImage.style.top = `${touch.clientY - 30}px`;
      dragImage.style.left = `${touch.clientX - 30}px`;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchDragging) return;
    const touch = e.changedTouches[0];
    const dragImage = document.getElementById('touch-drag-preview');
    if (dragImage) {
      dragImage.remove();
    }
    
    const canvasElement = document.querySelector('[data-testid="canvas-workspace"]');
    if (canvasElement) {
      const rect = canvasElement.getBoundingClientRect();
      if (
        touch.clientX >= rect.left &&
        touch.clientX <= rect.right &&
        touch.clientY >= rect.top &&
        touch.clientY <= rect.bottom
      ) {
        const handler = (window as any).__canvasTouchDropHandler;
        if (handler) {
          handler(touchDragging, touch.clientX, touch.clientY);
        }
      }
    }
    setTouchDragging(null);
  };

  const handleTouchCancel = () => {
    const dragImage = document.getElementById('touch-drag-preview');
    if (dragImage) {
      dragImage.remove();
    }
    setTouchDragging(null);
  };

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold flex items-center gap-2">
          Components
          {templates.length > 0 && (
            <Badge variant="secondary" className="text-xs" data-testid="badge-component-count">
              {templates.length}
            </Badge>
          )}
        </h2>
      </div>

      <div
        className="mb-4 rounded-lg border-2 border-dashed border-border bg-background/50 p-6 text-center hover-elevate cursor-pointer transition-colors"
        onClick={() => !uploadMutation.isPending && fileInputRef.current?.click()}
        data-testid="button-upload-component"
      >
        <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm font-medium mb-1">
          {uploadMutation.isPending ? "Uploading..." : "Upload Component"}
        </p>
        <p className="text-xs text-muted-foreground">
          Click to select one or more images
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileUpload}
          className="hidden"
          data-testid="input-file-upload"
          disabled={uploadMutation.isPending}
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">Loading components...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-8">
            <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              No components yet
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Upload component images to get started
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground mb-2">
              Drag components to canvas
            </p>
            <div className="grid grid-cols-2 gap-2">
              {templates.map((template) => (
                <div
                  key={template.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, template)}
                  onTouchStart={(e) => handleTouchStart(e, template)}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  onTouchCancel={handleTouchCancel}
                  className="group relative overflow-visible rounded-lg border bg-card p-2 cursor-move hover-elevate transition-all"
                  data-testid={`component-template-${template.id}`}
                >
                  <div className="aspect-square rounded-md bg-muted/30 mb-2 flex items-center justify-center">
                    <img
                      src={template.imageUrl}
                      alt={template.name}
                      className="max-w-full max-h-full object-contain pointer-events-none"
                      draggable={false}
                    />
                  </div>
                  <p className="text-xs font-medium truncate" title={template.name}>
                    {template.name}
                  </p>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute -top-1 -right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity bg-destructive text-destructive-foreground hover:bg-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteMutation.mutate(template.id);
                    }}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-template-${template.id}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
