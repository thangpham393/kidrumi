# Tập đánh vần — Góc Tiếng Việt (thiết kế)

> **Trạng thái (05/08/2026):** đã dựng xong toàn bộ luồng + **chương 1–2 (11 bài)**.
> Còn lại: bổ sung dữ liệu chương 3–6 vào `app/vietnamese/danh-van/data.ts` (chỉ là dữ
> liệu, không phải sửa giao diện), mini-game "chữ soi gương" b/d/p/q, và ảnh clay
> `public/illustrations/vi-danh-van.png` cho ô PickGrid (hiện rớt về emoji 🔤).
> ⚠️ Cần chạy lại `supabase/schema.sql` để tạo bảng `spell_progress` — chưa chạy thì tiến
> độ vẫn lưu localStorage bình thường, chỉ là không đồng bộ giữa các thiết bị.

Trò mới: **"Tập đánh vần"** (`/vietnamese/danh-van`) — bé học ghép âm → vần → tiếng →
thêm dấu thanh, theo đúng cách đánh vần lớp 1 (chương trình 2018) và mô phỏng bảng
"TẬP ĐÁNH VẦN" trong ảnh tham khảo.

---

## 1. Kiến trúc màn hình

```
/vietnamese                     ← thêm 1 ô PickGrid "Tập đánh vần"
/vietnamese/danh-van            ← BẢN ĐỒ: 6 chương × ~5 bài, mở khoá dần (mẫu smap-*)
/vietnamese/danh-van/[lessonId] ← 1 bài = 4 bước (mẫu hanzi 4 bước / 4 sao)
/vietnamese/danh-van/on-tap/[chapterId] ← Luyện tập tổng hợp cuối chương (mẫu hz-quiz)
/vietnamese/danh-van/bang       ← "Bảng đánh vần" tra cứu tự do (bấm ô nào đọc ô đó)
```

Tái dùng nguyên mẫu đã có trong repo:
- Bản đồ chương/mở khoá dần: `app/vietnamese/story/page.tsx` + `progress.ts` (`.smap-*`).
- Lưới bài + banner luyện tập tổng hợp: `app/chinese/hanzi/[unit]/page.tsx` (`.hz-*`).
- Đọc mẫu: `components/speak.ts` — `speak(text, "vi")`. Server **đã có** giọng
  `vi-VN-Wavenet-A` trong `app/api/tts/route.ts`, không cần cấu hình thêm; máy không có
  khoá TTS thì tự rớt về giọng `vi-VN` của trình duyệt.
- Thưởng: `ChildContext.addStars`, `useToast`, `celebrate`, `Emoji` (Fluent 3D).

---

## 2. Nội dung — 6 chương / 31 bài

| Chương | Tên | Bài |
|---|---|---|
| 1 | Nguyên âm & 6 thanh 🍎 | a·ă·â · o·ô·ơ · e·ê·i/y · u·ư · 6 dấu thanh |
| 2 | Phụ âm quen thuộc 🐝 | b · c/k · d/đ · g/gh/h · l/m · n/v |
| 3 | Phụ âm còn lại 🐘 | p/ph · t/th · r/s/x · ch/tr · nh/ng/ngh · gi/qu |
| 4 | Vần có âm cuối 🏠 | an·ăn·ân · on·ôn·ơn·un · am·ăm·âm·om · at·ăt·ât·ot · ac·ăc·âc·oc · ai·ao·au·ay·oi·ôi |
| 5 | Vần khó 🚀 | ang·ăng·ông · anh·ênh·inh · ia·ua·ưa · iê/yê·uô·ươ · oa·oe·uy·uê |
| 6 | Dễ nhầm & tổng ôn 🎯 | l/n · s/x & ch/tr · hỏi/ngã · r/d/gi |

Mỗi chương kết thúc bằng **Luyện tập tổng hợp** (mở khoá khi xong hết bài trong chương).

---

## 3. Một bài = 4 bước, 4 sao

**Bước 1 — Làm quen** 🔤
Chữ cỡ lớn trên thẻ clay, nút 🔊 đọc mẫu, 3 từ ví dụ kèm emoji (`bà 👵 · bé 👧 · bò 🐄`).
Bài chương 1 thêm mini-game **"chữ soi gương"** (b/d/p/q, n/u, m/w — như ảnh tham khảo):
kéo chữ đúng chiều vào ô.

**Bước 2 — Bảng đánh vần** 🎵 *(hình ảnh đặc trưng của trò)*
Bảng như poster: cột `âm đầu | vần | tiếng ngang | sắc | huyền | hỏi | nặng | ngã`.
Bấm một ô → đọc **theo nhịp đánh vần**, từng mảnh có khoảng nghỉ:

```
ca  → "cờ – a – ca"
cá  → "cờ – a – ca – sắc – cá"
bàn → "a – nờ – an ‖ bờ – an – ban – huyền – bàn"
```

Ô vừa đọc sáng lên + nảy nhẹ. Qua bước khi bé bấm hết một hàng.

**Bước 3 — Ghép tiếng** 🧩
Nghe yêu cầu ("Ghép tiếng **cỏ**") → bé chọn thẻ *âm đầu* + thẻ *vần* + *dấu thanh*
trên 3 hàng thẻ. Ghép xong tự đọc lại theo nhịp đánh vần. 6 lượt.

**Bước 4 — Nghe & chọn đúng** ✅
Nghe từ → chọn 1 trong 2–3 cách viết, **bẫy đúng lỗi hay gặp** (`lược đỏ / nược đỏ`,
`cỏ / cố`, `ngã / ngả`) — đúng mô-típ trong ảnh tham khảo. 6 lượt.

Mỗi bước xong = **1 ⭐**. Xong bước 4 → confetti + ghi nhận hoạt động.

---

## 4. Màu theo thanh điệu (dùng token, không hardcode)

Bám bảng màu poster nhưng quy về token có sẵn trong `globals.css`:

| Thanh | Token | Ví dụ |
|---|---|---|
| ngang | `--ink` | ca |
| sắc | `--green` | cá |
| huyền | `--blue` | cà |
| hỏi | `--red` | cả |
| nặng | `--pink` | cạ |
| ngã | `--brand` | cã |

Nền ô = bản `-soft` tương ứng; chữ dùng `--font-head` (Baloo 2, 800).

---

## 5. Dữ liệu

`app/vietnamese/danh-van/data.ts`

```ts
export type Tone = "ngang" | "sac" | "huyen" | "hoi" | "nga" | "nang";

export type Syllable = {
  text: string;      // "cá"
  onset: string;     // "c"      âm đầu ("" nếu không có)
  rime: string;      // "a"      vần
  tone: Tone;
  spell: string[];   // ["cờ","a","ca","sắc","cá"] — nhịp đọc mẫu
  word?: string;     // "con cá" — từ minh hoạ
  emoji?: string;    // "🐟"
  real?: boolean;    // tiếng có nghĩa (ô mờ nếu chỉ để luyện âm)
};

export type Lesson = {
  id: string;                       // "c2-b"
  title: string;                    // "Âm b"
  focus: string[];                  // ["b"]
  intro: { words: Syllable[]; note?: string };
  table: { onsets: string[]; rimes: string[] };  // sinh ô bảng đánh vần
  build: Syllable[];                // bước 3 — 6 tiếng cần ghép
  pick: { say: string; options: string[]; answer: string }[]; // bước 4
};

export type Chapter = { id: string; title: string; emoji: string; lessonIds: string[] };
```

Helper `spellOf(syl)` tự sinh chuỗi đánh vần từ onset/rime/tone (bảng tên âm:
`b→bờ, c→cờ, ch→chờ, ng→ngờ…`; tên thanh: `sắc/huyền/hỏi/ngã/nặng`), nên phần lớn dữ
liệu chỉ cần khai báo tiếng + từ minh hoạ.

---

## 6. Tiến độ & Nhiệm vụ

- `app/vietnamese/danh-van/progress.ts` — copy mẫu `story/progress.ts`: đồng bộ qua
  `activity_log` khi đăng nhập, `localStorage` cho khách, hợp nhất lạc quan.
- **Cần thêm `ActKind` mới `vi_spell`** trong `lib/missions.ts` — *không* dùng lại
  `"vietnamese"` vì kind đó đang đếm cho nhiệm vụ "Nghe hiểu 1 câu chuyện".
- Thêm nhiệm vụ: `{ key: "vi_spell", icon: "🔤", label: "Học 1 bài đánh vần", sources:
  ["vi_spell"], need: 1, href: "/vietnamese/danh-van" }`.
- Sao: 1⭐/bước (4⭐/bài) + 3⭐ thưởng khi qua Luyện tập tổng hợp.

---

## 7. Giao diện & responsive (bắt buộc theo DESIGN.md)

- Toàn bộ trong `.wrap` + `.panel`; namespace CSS mới `.dv-*`.
- Màn chơi **gói gọn 1 viewport** (mẫu `.h10-wrap`/`.ll-lesson`), chỉ bảng đánh vần được
  cuộn trong khung riêng `overflow-x:auto`.
- ≥1024: bảng 8 cột. ≤900: ẩn cột "ngã", cỡ chữ nhỏ lại. ≤720: bảng cuộn ngang trong
  khung, hàng thẻ ghép tiếng xuống 2 dòng, nút ≥44px. ≤380: tinh chỉnh cỡ chữ.
- Animation (ô nảy, thẻ ghép) bọc `@media (prefers-reduced-motion: reduce)`.
- Ảnh clay mới: `public/illustrations/vi-danh-van.png` (16:10) cho ô PickGrid — chưa có
  thì PickGrid tự rớt về emoji 🔤 trên nền gradient hồng.

---

## 8. Thứ tự làm

1. `data.ts` chương 1–2 + `spellOf()` + `progress.ts`.
2. Bản đồ `/vietnamese/danh-van` + ô PickGrid ở `/vietnamese` + `missions.ts`.
3. Màn bài 4 bước + CSS `.dv-*` + responsive.
4. Luyện tập tổng hợp + trang `Bảng đánh vần` tra cứu.
5. Bổ sung dữ liệu chương 3–6.
