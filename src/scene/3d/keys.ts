// Khóa trạng thái / kiểu vật rắn / kiểu bình mà bộ máy 3D vẽ được. Một cảnh chỉ được vào danh sách 3D khi MỌI khóa/kiểu của nó nằm ở đây (test kiểm).
export const KEYS_3D = new Set(['lq', 'lv', 'sk', 'sc', 'sa', 'sp', 'bb', 'bc', 'ta', 'tc', 'ck', 'cc', 'pc', 'pa', 'lamp', 'ht', 'st', 'gz', 'l2', 'l2v', 'gl', 'glc', 'tp', 'sm', 'smc', 'gc', 'ga', 'fl', 'flc', 'flp', 'mir'])
export const SOLIDS_3D = new Set(['lump', 'wire', 'powder'])
export const KINDS_3D = new Set(['tube', 'beaker', 'jar', 'flask', 'burner'])
export { SCENES_3D } from '../scene3d-list'
