import { useState } from "react";
import html2canvas from "html2canvas";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DownloadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canvasRef: React.RefObject<HTMLDivElement>;
}

export function DownloadDialog({ open, onOpenChange, canvasRef }: DownloadDialogProps) {
  const [fileName, setFileName] = useState("circuit-diagram");
  const [format, setFormat] = useState<"png" | "jpg">("png");
  const [resolution, setResolution] = useState([2]);
  const [transparentBg, setTransparentBg] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!canvasRef.current) return;

    setIsDownloading(true);

    try {
      const canvas = await html2canvas(canvasRef.current, {
        scale: resolution[0],
        backgroundColor: transparentBg ? null : "#ffffff",
        logging: false,
        useCORS: true,
        allowTaint: true,
        ignoreElements: (element) => {
          return element.hasAttribute('data-exclude-from-export');
        },
      });

      canvas.toBlob((blob) => {
        if (!blob) {
          throw new Error("Failed to create image");
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = `${fileName}.${format}`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);

        toast({
          title: "Download complete",
          description: `Your diagram has been saved as ${fileName}.${format}`,
        });

        onOpenChange(false);
      }, `image/${format}`);
    } catch (error) {
      console.error("Download error:", error);
      toast({
        title: "Download failed",
        description: error instanceof Error ? error.message : "Failed to generate diagram image",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-download">
        <DialogHeader>
          <DialogTitle>Download Diagram</DialogTitle>
          <DialogDescription>
            Configure export settings for your circuit diagram
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="filename">File Name</Label>
            <Input
              id="filename"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="circuit-diagram"
              data-testid="input-filename"
            />
          </div>

          <div className="space-y-3">
            <Label>Format</Label>
            <RadioGroup value={format} onValueChange={(v) => setFormat(v as "png" | "jpg")}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="png" id="png" data-testid="radio-format-png" />
                <Label htmlFor="png" className="font-normal">PNG (Recommended)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="jpg" id="jpg" data-testid="radio-format-jpg" />
                <Label htmlFor="jpg" className="font-normal">JPG</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Resolution</Label>
              <span className="text-sm text-muted-foreground">{resolution[0]}x</span>
            </div>
            <Slider
              value={resolution}
              onValueChange={setResolution}
              min={1}
              max={4}
              step={1}
              className="w-full"
              data-testid="slider-resolution"
            />
            <p className="text-xs text-muted-foreground">
              Higher resolution creates larger, clearer images
            </p>
          </div>

          {format === "png" && (
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="transparent">Transparent Background</Label>
                <p className="text-xs text-muted-foreground">
                  Remove white background
                </p>
              </div>
              <Switch
                id="transparent"
                checked={transparentBg}
                onCheckedChange={setTransparentBg}
                data-testid="switch-transparent-bg"
              />
            </div>
          )}
        </div>

        <Button
          onClick={handleDownload}
          disabled={isDownloading}
          className="w-full"
          data-testid="button-download-confirm"
        >
          <Download className="mr-2 h-4 w-4" />
          {isDownloading ? "Generating..." : "Download Diagram"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
