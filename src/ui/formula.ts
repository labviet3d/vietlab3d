const SUB = '₀₁₂₃₄₅₆₇₈₉'
/** Công thức/phương trình hiển thị: chỉ số dưới (CuSO4 → CuSO₄; chỉ đổi chữ số sau chữ cái hoặc ngoặc đóng) và mũi tên '->' → '→'. */
export const withSubscripts = (text: string) => text.replace(/(?<=[A-Za-z)\]])\d+/g, (d) => [...d].map((c) => SUB[+c]).join('')).replace(/\s*->\s*/g, ' → ')
