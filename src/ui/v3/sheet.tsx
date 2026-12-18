import type { ReactNode } from 'react'
import { Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import { Button } from './button'

/** Hộp thoại/ngăn kéo đáy: điện thoại = tấm sát đáy; màn rộng = hộp giữa. Có nút Đóng, Esc, khóa focus (React Aria). */
export function Sheet({ isOpen, onOpenChange, title, children, theme = 'light' }: { theme?: 'light' | 'dark'; isOpen: boolean; onOpenChange: (o: boolean) => void; title: string; children: ReactNode }) {
  return <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable data-theme={theme} className="v3 fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center">
    <Modal className="v3-sheet w-full max-w-lg rounded-t-3xl border border-line bg-s2 text-ink outline-none sm:rounded-3xl">
      <Dialog className="grid gap-4 p-5 outline-none">
        <Heading slot="title" className="text-xl font-bold">{title}</Heading>
        <div>{children}</div>
        <div className="flex justify-end"><Button variant="primary" onPress={() => onOpenChange(false)}>Đóng</Button></div>
      </Dialog>
    </Modal>
  </ModalOverlay>
}
