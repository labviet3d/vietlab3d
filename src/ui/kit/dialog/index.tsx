import type { ReactNode } from 'react'
import { Button, Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components'

export function KitDialog({ isOpen, onOpenChange, title, children }: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}) {
  return <ModalOverlay className="kit-dialog-backdrop" isOpen={isOpen} onOpenChange={onOpenChange} isDismissable>
    <Modal className="kit-dialog-modal"><Dialog className="kit-dialog">
      <Heading slot="title">{title}</Heading>
      <div>{children}</div>
      <Button className="kit-button kit-button--secondary" onPress={() => onOpenChange(false)}>Đóng</Button>
    </Dialog></Modal>
  </ModalOverlay>
}
