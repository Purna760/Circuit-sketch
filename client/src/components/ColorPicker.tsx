import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { wireColors } from "@shared/schema";
import { Palette } from "lucide-react";

interface ColorPickerProps {
  selectedColor: string;
  onColorChange: (color: string) => void;
}

export function ColorPicker({ selectedColor, onColorChange }: ColorPickerProps) {
  const [customColor, setCustomColor] = useState(selectedColor);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          data-testid="button-color-picker"
        >
          <div
            className="h-4 w-4 rounded-full border-2 border-white shadow-sm"
            style={{ backgroundColor: selectedColor }}
          />
          <Palette className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64" data-testid="popover-color-picker">
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Wire Color</h4>
          
          <div className="grid grid-cols-4 gap-2">
            {wireColors.map((color) => (
              <button
                key={color.hex}
                onClick={() => onColorChange(color.hex)}
                className={`h-10 w-10 rounded-md border-2 transition-all hover-elevate ${
                  selectedColor === color.hex
                    ? "border-primary ring-2 ring-primary ring-offset-2"
                    : "border-border"
                }`}
                style={{ backgroundColor: color.hex }}
                title={color.name}
                data-testid={`button-color-${color.name.toLowerCase()}`}
              />
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Custom Color</label>
            <div className="flex gap-2">
              <Input
                type="text"
                value={customColor}
                onChange={(e) => setCustomColor(e.target.value)}
                placeholder="#000000"
                className="h-8 font-mono text-xs"
                data-testid="input-custom-color"
              />
              <Button
                size="sm"
                onClick={() => onColorChange(customColor)}
                data-testid="button-apply-custom-color"
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
