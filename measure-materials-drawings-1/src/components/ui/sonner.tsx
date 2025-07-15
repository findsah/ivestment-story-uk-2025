import React from "react"
import { Toaster as Sonner, toast } from "sonner"
import { useTheme } from "@/components/theme-provider"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

// Safe toast wrapper to prevent toString errors
const safeToast = {
  success: (message: any) => {
    try {
      const safeMessage = message == null ? 'Success' : 
        typeof message === 'string' ? message :
        typeof message === 'object' ? JSON.stringify(message) :
        String(message)
      return toast.success(safeMessage)
    } catch {
      return toast.success('Success')
    }
  },
  error: (message: any) => {
    try {
      const safeMessage = message == null ? 'Error' : 
        typeof message === 'string' ? message :
        typeof message === 'object' ? JSON.stringify(message) :
        String(message)
      return toast.error(safeMessage)
    } catch {
      return toast.error('Error')
    }
  },
  info: (message: any) => {
    try {
      const safeMessage = message == null ? 'Info' : 
        typeof message === 'string' ? message :
        typeof message === 'object' ? JSON.stringify(message) :
        String(message)
      return toast.info(safeMessage)
    } catch {
      return toast.info('Info')
    }
  }
}

export { Toaster, toast, safeToast }