import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

interface ToolbarItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}

interface FloatingToolbarProps {
  items: ToolbarItem[];
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  items,
  position = 'top',
  className
}) => {
  const positionClasses = {
    top: 'top-4 left-1/2 transform -translate-x-1/2 flex-row',
    bottom: 'bottom-4 left-1/2 transform -translate-x-1/2 flex-row',
    left: 'left-4 top-1/2 transform -translate-y-1/2 flex-col',
    right: 'right-4 top-1/2 transform -translate-y-1/2 flex-col'
  };

  return (
    <div className={cn(
      'fixed z-50 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-2 flex gap-1',
      'animate-in fade-in-0 slide-in-from-top-2 duration-200',
      positionClasses[position],
      className
    )}>
      {items.map((item) => (
        <Tooltip key={item.id}>
          <TooltipTrigger asChild>
            <Button
              variant={item.active ? 'default' : 'ghost'}
              size="sm"
              onClick={item.onClick}
              disabled={item.disabled}
              className={cn(
                'h-10 w-10 p-0 transition-all duration-200',
                item.active && 'bg-blue-500 hover:bg-blue-600 text-white',
                !item.active && 'hover:bg-gray-100'
              )}
            >
              {item.icon}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{item.label}</p>
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
};