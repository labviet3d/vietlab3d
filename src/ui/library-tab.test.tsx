import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LibraryTab } from "./library-tab"

describe('mỗi thẻ chỉ xuất hiện một lần khi không lọc nhóm', () => {
  it('110 thẻ duy nhất, không lặp theo nhóm', () => {
    const html = renderToStaticMarkup(<LibraryTab onOpen={() => {}} onOpenBench={() => {}} />)
    expect((html.match(/class="experiment-card"/g) ?? []).length).toBe(110)
  })
})
