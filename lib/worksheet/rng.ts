// Bộ sinh số ngẫu nhiên CÓ HẠT GIỐNG (seed) — bắt buộc dùng cho worksheet.
// Lý do: đề được sinh ngay khi render (cả trên server lẫn client), nếu dùng
// Math.random() thì server và client ra hai đề khác nhau → lệch hydration.
// Cùng một seed luôn cho ra cùng một phiếu, nên "Tạo lại" chỉ cần đổi seed.

export type Rng = {
  /** Số nguyên trong [min, max] (bao gồm hai đầu). */
  int(min: number, max: number): number;
  /** Chọn ngẫu nhiên một phần tử. */
  pick<T>(list: readonly T[]): T;
  /** Trộn mảng (trả về mảng mới). */
  shuffle<T>(list: readonly T[]): T[];
};

export function makeRng(seed: number): Rng {
  // mulberry32 — nhỏ gọn, phân phối đủ tốt cho việc ra đề.
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) =>
    min + Math.floor(next() * (max - min + 1));
  return {
    int,
    pick: (list) => list[int(0, list.length - 1)],
    shuffle: (list) => {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = int(0, i);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}
