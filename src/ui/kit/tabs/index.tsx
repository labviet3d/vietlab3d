import type { ReactNode } from 'react'
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'react-aria-components'

export type KitTabItem = { id: string; label: string; content: ReactNode; isDisabled?: boolean }

export function KitTabs({ label, items, selectedKey, onSelectionChange }: {
  label: string
  items: KitTabItem[]
  selectedKey?: string
  onSelectionChange?: (key: string) => void
}) {
  return <Tabs className="kit-tabs" aria-label={label} selectedKey={selectedKey} onSelectionChange={(key) => onSelectionChange?.(String(key))}>
    <TabList aria-label={label} className="kit-tabs__list" items={items}>
      {(item) => <Tab id={item.id} isDisabled={item.isDisabled} className="kit-tabs__tab">{item.label}</Tab>}
    </TabList>
    <TabPanels items={items}>
      {(item) => <TabPanel id={item.id} className="kit-tabs__panel">{item.content}</TabPanel>}
    </TabPanels>
  </Tabs>
}
