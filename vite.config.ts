import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// Test nặng (lưới 384 mô phỏng, 110 quy trình, held-out chat) mất ≤ ~1 s khi máy rảnh nhưng > 5 s (mặc định) khi CPU quá tải
// (đo: 150 tiến trình bận trên 12 lõi → 2/3 lần chạy lỗi hết thời gian). Nới thời gian chờ, KHÔNG nới kiểm tra.
export default defineConfig({ plugins: [react(), tailwindcss()], test: { testTimeout: 30000, hookTimeout: 30000 } })
