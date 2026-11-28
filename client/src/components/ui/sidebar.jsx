import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils.js';
import { Button } from './button.jsx';
import { Sheet, SheetContent } from './sheet.jsx';
import { TooltipProvider } from './tooltip.jsx';

const SidebarContext = React.createContext(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error('useSidebar must be used within a SidebarProvider');
  return context;
}

const SidebarProvider = React.forwardRef(({ defaultOpen = true, open: openProp, onOpenChange, className, style, children, ...props }, ref) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const open = openProp ?? uncontrolledOpen;

  React.useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const handler = (event) => setIsMobile(event.matches);
    setIsMobile(query.matches);
    query.addEventListener('change', handler);
    return () => query.removeEventListener('change', handler);
  }, []);

  const setOpen = React.useCallback(
    (value) => {
      const next = typeof value === 'function' ? value(open) : value;
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange, openProp],
  );

  return (
    <SidebarContext.Provider
      value={{
        state: open ? 'expanded' : 'collapsed',
        open,
        setOpen,
        isMobile,
        mobileOpen,
        setMobileOpen,
        toggleSidebar: () => (isMobile ? setMobileOpen(!mobileOpen) : setOpen(!open)),
      }}
    >
      <TooltipProvider delayDuration={0}>
        <div
          ref={ref}
          style={{ '--sidebar-width': '16rem', ...style }}
          data-state={open ? 'expanded' : 'collapsed'}
          className={cn('group/sidebar-wrapper flex min-h-svh w-full', className)}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
});
SidebarProvider.displayName = 'SidebarProvider';

const Sidebar = React.forwardRef(({ side = 'left', variant = 'sidebar', collapsible = 'offcanvas', className, children, ...props }, ref) => {
  const { isMobile, mobileOpen, setMobileOpen } = useSidebar();

  if (collapsible === 'none') {
    return (
      <div ref={ref} className={cn('flex h-full w-[var(--sidebar-width)] flex-col bg-sidebar text-sidebar-foreground', className)} {...props}>
        {children}
      </div>
    );
  }

  if (isMobile) {
    return (
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side={side} className="w-[var(--sidebar-width)] bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden">
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop layouts use <SidebarDesktop /> directly; nothing extra is needed here.
  return null;
});
Sidebar.displayName = 'Sidebar';

const SidebarDesktop = React.forwardRef(({ className, children, side = 'left', ...props }, ref) => {
  const { state } = useSidebar();
  if (state === 'collapsed') return null;
  return (
    <aside
      ref={ref}
      data-state={state}
      className={cn(
        'fixed inset-y-0 z-40 hidden h-svh w-[var(--sidebar-width)] flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-200 md:flex',
        side === 'right' ? 'right-0 border-l' : 'left-0 border-r',
        className,
      )}
      {...props}
    >
      {children}
    </aside>
  );
});
SidebarDesktop.displayName = 'SidebarDesktop';

const SidebarTrigger = React.forwardRef(({ className, onClick, ...props }, ref) => {
  const { toggleSidebar } = useSidebar();
  return (
    <Button ref={ref} variant="ghost" size="icon" className={cn('h-9 w-9', className)} onClick={(event) => { onClick?.(event); toggleSidebar(); }} {...props}>
      <Menu className="h-4 w-4" />
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  );
});
SidebarTrigger.displayName = 'SidebarTrigger';

const SidebarHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-col gap-2 p-4', className)} {...props} />
));
const SidebarFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-col gap-2 p-4', className)} {...props} />
));
const SidebarContent = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2', className)} {...props} />
));

const SidebarGroup = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('relative flex w-full min-w-0 flex-col p-1', className)} {...props} />
));
const SidebarGroupLabel = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground', className)} {...props} />
));
const SidebarGroupContent = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('w-full text-sm', className)} {...props} />
));

const SidebarMenu = React.forwardRef(({ className, ...props }, ref) => (
  <ul ref={ref} className={cn('flex w-full min-w-0 flex-col gap-1', className)} {...props} />
));
const SidebarMenuItem = React.forwardRef(({ className, ...props }, ref) => (
  <li ref={ref} className={cn('group/menu-item relative', className)} {...props} />
));

const sidebarMenuButtonVariants = cva(
  'peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none ring-sidebar-ring transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0',
  {
    variants: { variant: { default: '', outline: 'bg-sidebar shadow-sm' }, size: { default: 'h-9', sm: 'h-8 text-xs', lg: 'h-10' } },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);
const SidebarMenuButton = React.forwardRef(({ asChild = false, isActive = false, variant = 'default', size = 'default', tooltip, className, children, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      ref={ref}
      data-active={isActive}
      className={cn(sidebarMenuButtonVariants({ variant, size }), isActive && 'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground', className)}
      {...props}
    >
      {children}
    </Comp>
  );
});
SidebarMenuButton.displayName = 'SidebarMenuButton';

const SidebarMenuAction = React.forwardRef(({ className, ...props }, ref) => (
  <button ref={ref} className={cn('absolute right-1 top-1.5 flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-sidebar-accent group-hover/menu-item:opacity-100', className)} {...props} />
));
const SidebarMenuSub = React.forwardRef(({ className, ...props }, ref) => (
  <ul ref={ref} className={cn('mx-3.5 flex min-w-0 flex-col gap-1 border-l border-sidebar-border py-1 pl-2.5', className)} {...props} />
));
const SidebarMenuSubItem = React.forwardRef((props, ref) => <li ref={ref} {...props} />);
const SidebarMenuSubButton = React.forwardRef(({ asChild = false, size = 'md', isActive, className, ...props }, ref) => {
  const Comp = asChild ? Slot : 'a';
  return <Comp ref={ref} className={cn('flex h-8 items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&>svg]:size-4', isActive && 'bg-sidebar-accent text-sidebar-accent-foreground', className)} {...props} />;
});

const SidebarInset = React.forwardRef(({ className, ...props }, ref) => (
  <main ref={ref} className={cn('relative flex min-h-svh flex-1 flex-col bg-background', className)} {...props} />
));

const SidebarRail = React.forwardRef(({ className, ...props }, ref) => (
  <button ref={ref} aria-label="Toggle sidebar" className={cn('absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-sidebar-border md:block', className)} {...props} />
));

export {
  SidebarProvider,
  Sidebar,
  SidebarDesktop,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarInset,
  SidebarRail,
  useSidebar,
  X,
};
