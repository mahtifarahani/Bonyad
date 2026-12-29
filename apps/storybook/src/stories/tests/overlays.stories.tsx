import { RavandProvider } from '@bonyad/ravand/app'
import {
  createModal,
  FormDialog,
  showConfirm,
  showModal,
} from '@bonyad/ravand/dialog'
import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@bonyad/ui/alert-dialog'
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteList,
} from '@bonyad/ui/autocomplete'
import { Button } from '@bonyad/ui/button'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
} from '@bonyad/ui/color-picker'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from '@bonyad/ui/combobox'
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@bonyad/ui/command'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@bonyad/ui/context-menu'
import { DatePicker } from '@bonyad/ui/date-picker'
import { DateRangePicker } from '@bonyad/ui/date-range-picker'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'
import { useDirection } from '@bonyad/ui/direction'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@bonyad/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@bonyad/ui/hover-card'
import { useLocale } from '@bonyad/ui/locale'
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from '@bonyad/ui/menubar'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@bonyad/ui/navigation-menu'
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@bonyad/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@bonyad/ui/sheet'
import { TokenInput } from '@bonyad/ui/token-input'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'
import { Tour } from '@bonyad/ui/tour'
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuInput,
  TriggerMenuList,
} from '@bonyad/ui/trigger-menu'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  QueryClient,
  QueryClientProvider,
  queryOptions,
} from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'

/**
 * Not documentation: the page `tests/overlays.interactions.spec.ts` opens. It has every overlay with
 * more content than a small window holds, alone and inside Ravand's `FormDialog`. Each trigger's
 * `data-testid` is the overlay's name, and the last thing in each popup is `… 40` or `The end`.
 */
const meta = {
  title: 'Tests/Overlays',
  tags: ['!dev', '!autodocs', 'no-screenshot'],
} satisfies Meta

export default meta
type Story = StoryObj

const names = Array.from({ length: 40 }, (_, index) => `Option ${index + 1}`)
const people = names.map((name) => ({ value: name, label: name }))

const long = (
  <div>
    {names.map((name) => (
      <p key={name} className="py-1">
        {name}
      </p>
    ))}
    <button type="button">The end</button>
  </div>
)

const cities = (
  <ComboboxList>
    {(name: string) => (
      <ComboboxItem key={name} value={name}>
        {name}
      </ComboboxItem>
    )}
  </ComboboxList>
)

function ComboboxMultiple() {
  const anchor = useComboboxAnchor()
  return (
    <Combobox items={names} multiple defaultValue={['Option 1', 'Option 2']}>
      <ComboboxChips ref={anchor}>
        <ComboboxValue>
          {(chosen: string[]) =>
            chosen.map((name) => (
              <ComboboxChip key={name} value={name}>
                {name}
              </ComboboxChip>
            ))
          }
        </ComboboxValue>
        <ComboboxChipsInput
          data-testid="combobox-multiple"
          aria-label="Cities"
        />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>{cities}</ComboboxContent>
    </Combobox>
  )
}

function CommandPalette() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        type="button"
        data-testid="command"
        onClick={() => setOpen(true)}
        variant="outline"
      >
        Command
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Commands">
        <Command>
          <CommandInput placeholder="Search" />
          <CommandList>
            <CommandGroup heading="Options">
              {names.map((name) => (
                <CommandItem key={name} value={name}>
                  {name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}

/** Without a target: beside one at the bottom of a phone the drawer goes up (`tour.interactions`). */
function LongTour() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        type="button"
        data-testid="tour"
        onClick={() => setOpen(true)}
        variant="outline"
      >
        Tour
      </Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            title: 'Tour',
            description: [...names, 'The end'].map((name) => (
              <span key={name} className="block py-1">
                {name}
              </span>
            )),
          },
        ]}
      />
    </>
  )
}

const button = (name: string) => (
  <Button type="button" variant="outline" data-testid={name}>
    {name}
  </Button>
)

function Overlays() {
  return (
    <div className="flex flex-col items-start gap-6">
      <Dialog>
        <DialogTrigger render={button('dialog')} />
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Dialog</DialogTitle>
            <DialogDescription>Long content</DialogDescription>
          </DialogHeader>
          {long}
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger render={button('short-dialog')} />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dialog</DialogTitle>
            <DialogDescription>Short content</DialogDescription>
          </DialogHeader>
          <button type="button">The end</button>
        </DialogContent>
      </Dialog>
      <Sheet>
        <SheetTrigger render={button('sheet')} />
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Sheet</SheetTitle>
            <SheetDescription>Long content</SheetDescription>
          </SheetHeader>
          {long}
        </SheetContent>
      </Sheet>
      <Drawer>
        <DrawerTrigger render={button('drawer')} />
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Drawer</DrawerTitle>
            <DrawerDescription>Long content</DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto">{long}</div>
        </DrawerContent>
      </Drawer>
      <AlertDialog>
        <AlertDialogTrigger render={button('alert-dialog')} />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete it?</AlertDialogTitle>
            <AlertDialogDescription>
              This can’t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>The end</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Button
        type="button"
        variant="outline"
        data-testid="confirm"
        onClick={() =>
          void showConfirm({ title: 'Delete it?', confirmLabel: 'The end' })
        }
      >
        confirm
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger render={button('dropdown-menu')} />
        <DropdownMenuContent>
          {names.map((name) => (
            <DropdownMenuItem key={name}>{name}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger render={button('submenu')} />
        <DropdownMenuContent>
          <DropdownMenuItem>First</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {names.map((name) => (
                <DropdownMenuItem key={name}>{name}</DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
      <ContextMenu>
        <ContextMenuTrigger render={button('context-menu')} />
        <ContextMenuContent>
          {names.map((name) => (
            <ContextMenuItem key={name}>{name}</ContextMenuItem>
          ))}
        </ContextMenuContent>
      </ContextMenu>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger data-testid="menubar">menubar</MenubarTrigger>
          <MenubarContent>
            {names.map((name) => (
              <MenubarItem key={name}>{name}</MenubarItem>
            ))}
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger data-testid="navigation-menu">
              navigation-menu
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              {names.slice(0, 5).map((name) => (
                <NavigationMenuLink key={name} href="#">
                  {name}
                </NavigationMenuLink>
              ))}
              <NavigationMenuLink href="#">The end</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <Popover>
        <PopoverTrigger render={button('popover')} />
        <PopoverContent>
          <PopoverTitle>Popover</PopoverTitle>
          {long}
        </PopoverContent>
      </Popover>
      <Select items={names}>
        <SelectTrigger data-testid="select" aria-label="City">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {names.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Combobox items={names}>
        <ComboboxInput data-testid="combobox" aria-label="City" />
        <ComboboxContent>{cities}</ComboboxContent>
      </Combobox>
      <ComboboxMultiple />
      <Combobox items={names} defaultValue="Option 1">
        <ComboboxTrigger
          data-testid="combobox-button"
          render={<Button type="button" variant="outline" />}
        >
          <ComboboxValue />
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput showTrigger={false} aria-label="Search" />
          {cities}
        </ComboboxContent>
      </Combobox>
      <Autocomplete items={names} openOnFocus>
        <AutocompleteInput data-testid="autocomplete" aria-label="Job" />
        <AutocompleteContent>
          <AutocompleteList />
        </AutocompleteContent>
      </Autocomplete>
      <TokenInput
        data-testid="token-input"
        aria-label="Tags"
        suggestions={names}
      />
      <TriggerMenu triggers={[{ char: '@', items: people }]}>
        <TriggerMenuInput data-testid="trigger-menu" aria-label="Note" />
        <TriggerMenuContent>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
      <DatePicker data-testid="date-picker" defaultValue="2026-12-01" />
      <DateRangePicker
        data-testid="date-range-picker"
        clearable
        defaultValue={{ from: '2026-12-01', to: '2026-12-09' }}
      />
      <ColorPicker aria-label="Colour" defaultValue="#22c55e">
        <Popover>
          <PopoverTrigger render={button('color-picker')} />
          <PopoverContent aria-label="Colour">
            <ColorPickerArea />
            <ColorPickerSlider channel="hue" />
            <ColorPickerInput />
          </PopoverContent>
        </Popover>
      </ColorPicker>
      <CommandPalette />
      <LongTour />
      <HoverCard>
        <HoverCardTrigger render={button('hover-card')} />
        <HoverCardContent>The end</HoverCardContent>
      </HoverCard>
      <Tooltip>
        <TooltipTrigger render={button('tooltip')} />
        <TooltipContent>The end</TooltipContent>
      </Tooltip>
    </div>
  )
}

const citiesQuery = (text: string) =>
  queryOptions({
    queryKey: ['cities', text],
    queryFn: () =>
      Promise.resolve(
        people.filter(({ label }) =>
          label.toLowerCase().includes(text.toLowerCase()),
        ),
      ),
  })

function OverlaysForm() {
  const form = useAppForm({
    defaultValues: { city: undefined as string | undefined },
    onSubmit: () => undefined,
  })
  return (
    <Form form={form}>
      <Overlays />
      <form.AppField name="city">
        {(field) => (
          <field.AsyncCombobox
            label="AsyncCity"
            query={citiesQuery}
            getLabel={(city) => city.label}
            getValue={(city) => city.value}
          />
        )}
      </form.AppField>
      <FormActions>
        <form.SubmitButton>Save</form.SubmitButton>
      </FormActions>
    </Form>
  )
}

const OverlaysDialog = createModal(() => (
  <FormDialog title="Form dialog">
    <OverlaysForm />
  </FormDialog>
))

function Panel({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())
  const { locale } = useLocale()
  const dir = useDirection()
  return (
    <QueryClientProvider client={queryClient}>
      <RavandProvider locale={locale} dir={dir} theme={false}>
        {children}
      </RavandProvider>
    </QueryClientProvider>
  )
}

/** The space above and below lets the test put any trigger in the middle of the window. */
export const Alone: Story = {
  render: () => (
    <Panel>
      <div className="px-6 py-[100vh]">
        <Overlays />
      </div>
    </Panel>
  ),
}

export const InFormDialog: Story = {
  render: () => (
    <Panel>
      <div className="p-6">
        <Button onClick={() => void showModal(OverlaysDialog)}>
          Open the form
        </Button>
      </div>
    </Panel>
  ),
}
