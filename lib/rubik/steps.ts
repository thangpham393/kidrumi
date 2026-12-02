// ---------------------------------------------------------------------------
// Nội dung 9 chặng "Khối Rubik" (cách giải tầng-theo-tầng cho bé 5 tuổi).
//
// Quy ước khối: VÀNG ở TRÊN, TRẮNG ở DƯỚI, XANH LÁ hướng về bé. Mọi `setup` mở đầu
// bằng "z2" để xoay bảng màu chuẩn của cubing.js (trắng trên) thành như vậy — dùng
// z2 chứ không x2 để mặt xanh lá vẫn ở phía trước.
//
// `setup` mô tả trạng thái khối SAU KHI làm xong công thức (twisty-player đặt
// experimental-setup-anchor="end"); trạng thái TRƯỚC = setup + đảo ngược `alg`.
// Nhờ vậy công thức luôn kết thúc đúng ở ảnh "SAU".
//
// `mask` = experimental-stickering-mask-orbits: tô xám (I) các viên chưa cần quan
// tâm ở chặng này để bé chỉ nhìn phần đang học. Thứ tự viên theo cubing.js:
//   EDGES   UF UR UB UL · DF DR DB DL · FR FL BR BL  (4 cạnh đầu = cạnh TRẮNG)
//   CORNERS UFR URB UBL ULF · DRF DFL DLB DBR       (4 góc đầu = góc TRẮNG)
//   CENTERS U L F R B D
// "-" = đủ màu, "I" = xám, "O" = chỉ tô mặt chính (màu vàng).
// ---------------------------------------------------------------------------

import { splitAlg } from "./moves";

export type StuckCase = {
  title: string; // tình huống bé hay gặp
  fix: string; // cách gỡ, câu ngắn
  alg?: string; // công thức gỡ (nếu có) — hiện ở chế độ bố mẹ
};

export type StepVariant = {
  label: string; // vd "Sang phải ➡️"
  setup: string;
  alg: string;
  chunks: string[];
  rhyme: string;
};

export type RubikStep = {
  id: number;
  slug: string;
  title: string;
  emoji: string;
  goal: string; // mục tiêu ngắn (đọc cho bé)
  checkpoint: string; // "Mốc kiểm tra": khối trông thế nào khi xong chặng
  setup: string; // trạng thái SAU (anchor = end)
  alg: string; // công thức chuẩn
  chunks: string[]; // chia công thức thành nhịp (thường 4 nước)
  kidMoves: string[]; // từng nước để vẽ mũi tên + tay
  rhyme: string; // câu vần đọc theo nhịp
  tip: string; // mẹo ngắn
  stuckCases: StuckCase[];
  mask?: string; // tô xám viên không liên quan
  parentNote: string; // giải thích ngắn cho bố mẹ (ký hiệu chuẩn)
  variants?: StepVariant[]; // bước có 2 trường hợp (vd tầng 2: trái/phải)
  audio?: string; // giai đoạn 2: file mp3 giọng đọc sẵn
};

const M_WHITE_EDGES = "EDGES:----IIIIIIII,CORNERS:IIIIIIII,CENTERS:------";
const M_LAYER1 = "EDGES:----IIIIIIII,CORNERS:----IIII,CENTERS:------";
const M_F2L = "EDGES:----IIII----,CORNERS:----IIII,CENTERS:------";
const M_YCROSS = "EDGES:----OOOO----,CORNERS:----IIII,CENTERS:------";
const M_YEDGES = "EDGES:------------,CORNERS:----OOOO,CENTERS:------";

function step(s: Omit<RubikStep, "kidMoves">): RubikStep {
  return { ...s, kidMoves: splitAlg(s.alg) };
}

export const RUBIK_STEPS: RubikStep[] = [
  step({
    id: 0,
    slug: "lam-quen",
    title: "Làm quen",
    emoji: "👋",
    goal: "Chào Khối Rubik! Khối có 6 mặt, mỗi mặt một màu.",
    checkpoint: "Con gọi đúng tên 6 mặt: Trên vàng, Dưới trắng, Trước xanh lá, Sau xanh dương, Trái đỏ, Phải cam.",
    setup: "z2",
    alg: "y y y y",
    chunks: ["y y y y"],
    rhyme: "Vàng trên đầu – Trắng dưới chân – Xanh lá nhìn con",
    tip: "Viên ở chính giữa mỗi mặt là viên TÂM. Tâm không bao giờ đổi chỗ, nên tâm cho biết mặt đó màu gì.",
    stuckCases: [
      {
        title: "Con không biết cầm thế nào",
        fix: "Cầm khối bằng hai tay. Mặt vàng ở trên, mặt xanh lá nhìn về con.",
      },
      {
        title: "Viên nào là cạnh, viên nào là góc?",
        fix: "Viên góc có 3 màu, nằm ở góc. Viên cạnh có 2 màu, nằm giữa hai góc.",
      },
    ],
    parentNote:
      "6 mặt: U (Trên), D (Dưới), F (Trước), B (Sau), L (Trái), R (Phải). Chữ cái = xoay mặt đó 90° theo chiều kim đồng hồ khi nhìn thẳng vào mặt ấy; thêm ' là ngược chiều, thêm 2 là xoay 180°. y = xoay cả khối.",
  }),
  step({
    id: 1,
    slug: "bong-hoa",
    title: "Bông hoa",
    emoji: "🌼",
    goal: "Đưa 4 cạnh trắng lên quanh tâm vàng, thành bông hoa.",
    checkpoint: "Tâm vàng ở giữa, 4 cạnh trắng bao quanh như 4 cánh hoa.",
    setup: "z2 F2 R2 B2 L2 U",
    alg: "F2 U R2 U' L2",
    chunks: ["F2 U", "R2 U' L2"],
    rhyme: "Tìm cánh trắng – Chỗ trống ở trên – Xoay hai lần – Thêm một cánh",
    tip: "Trước khi đưa cánh mới lên, xoay mặt Trên để chỗ phía trên còn TRỐNG, kẻo đẩy mất cánh cũ.",
    stuckCases: [
      {
        title: "Cạnh trắng nằm ở hàng giữa",
        fix: "Xoay mặt bên cạnh nó một lần là cạnh trắng lên trên ngay.",
      },
      {
        title: "Cạnh trắng nằm trên nhưng mặt trắng quay ra ngoài",
        fix: "Xoay mặt Trước một lần để kéo nó xuống hàng giữa, rồi đưa lên lại.",
        alg: "F U' R",
      },
      {
        title: "Đưa cánh mới lên làm rơi cánh cũ",
        fix: "Xoay mặt Trên trước, để chỗ trống nằm ngay trên cạnh trắng.",
      },
    ],
    mask: M_WHITE_EDGES,
    parentNote:
      "Daisy: 4 cạnh trắng quanh tâm vàng (U). Cạnh ở D với trắng úp xuống → xoay U cho trống ô phía trên rồi F2/R2/B2/L2. Cạnh ở hàng giữa → 1 nước F/R/B/L.",
  }),
  step({
    id: 2,
    slug: "dau-cong-trang",
    title: "Dấu cộng trắng",
    emoji: "➕",
    goal: "Chuyển bông hoa xuống dưới thành dấu cộng trắng.",
    checkpoint: "Mặt dưới có dấu cộng trắng, và màu thứ hai của mỗi cạnh trắng giống tâm bên cạnh nó.",
    setup: "z2",
    alg: "U F2 U' R2 U B2 U L2",
    chunks: ["U F2", "U' R2", "U B2", "U L2"],
    rhyme: "Xoay mặt Trên – Khớp màu tâm – Xoay hai lần – Cánh xuống nhà",
    tip: "Nhìn màu thứ hai của cánh hoa. Xoay mặt Trên đến khi nó đứng trên tâm cùng màu, rồi xoay mặt đó 2 lần.",
    stuckCases: [
      {
        title: "Dấu cộng trắng có rồi mà màu bên không khớp",
        fix: "Một cánh đã xuống sai chỗ. Đưa nó lên lại bằng cách xoay mặt đó 2 lần, rồi làm lại cho khớp màu.",
      },
      {
        title: "Cánh hoa không khớp màu nào",
        fix: "Xoay mặt Trên thêm từng nấc. Thế nào cũng có lúc khớp màu.",
      },
    ],
    mask: M_WHITE_EDGES,
    parentNote:
      "White cross: với mỗi cạnh trắng ở U, AUF (U/U'/U2) cho màu cạnh trùng tâm bên, rồi F2 (hoặc R2/B2/L2) để đưa xuống D. Sau bước này trắng nằm DƯỚI suốt phần còn lại.",
  }),
  step({
    id: 3,
    slug: "tang-1",
    title: "Xây tầng 1",
    emoji: "🏠",
    goal: "Đưa 4 góc trắng xuống dưới. Dùng điệu nhảy!",
    checkpoint: "Mặt dưới trắng kín. Hàng dưới cùng của 4 mặt bên đều cùng màu với tâm.",
    setup: "z2",
    alg: "R U R' U' R U R' U' R U R' U'",
    chunks: ["R U R' U'", "R U R' U'", "R U R' U'"],
    rhyme: "Phải lên – Trên trái – Phải xuống – Trên về",
    tip: "Đặt góc trắng ở trên, ngay phía trên chỗ của nó (góc trước-phải). Nhảy điệu nhảy, lặp lại cho đến khi góc vào đúng chỗ.",
    stuckCases: [
      {
        title: "Góc trắng nằm dưới nhưng sai chỗ hoặc xoay sai",
        fix: "Đưa góc đó ra trước-phải, nhảy điệu nhảy 1 lần là góc lên trên. Rồi làm lại như thường.",
        alg: "R U R' U'",
      },
      {
        title: "Nhảy mãi mà góc chưa vào",
        fix: "Kiểm tra góc có đúng màu với hai tâm bên cạnh không. Sai thì xoay mặt Trên đưa nó đến chỗ đúng.",
      },
      {
        title: "Dấu cộng trắng bị vỡ",
        fix: "Con đã xoay mặt Trước hoặc mặt Trái. Điệu nhảy chỉ dùng mặt Phải và mặt Trên thôi nhé.",
      },
    ],
    mask: M_LAYER1,
    parentNote:
      "Góc tầng 1: đặt góc trắng ở UFR ngay trên ô DFR đích, lặp R U R' U' (tối đa 5 lần) đến khi vào đúng. Góc bị kẹt sai ở D: R U R' U' một lần để đưa lên U.",
  }),
  step({
    id: 4,
    slug: "tang-2",
    title: "Tầng 2",
    emoji: "🧱",
    goal: "Đưa cạnh từ trên xuống hàng giữa, sang phải hoặc sang trái.",
    checkpoint: "Hàng dưới và hàng giữa của 4 mặt bên đều cùng màu với tâm — xong 2 tầng!",
    setup: "z2",
    alg: "U R U' R' U' F' U F",
    chunks: ["U R U' R'", "U' F' U F"],
    rhyme: "Trên trái – Phải lên – Trên phải – Phải xuống · Trên phải – Trước trái – Trên trái – Trước phải",
    tip: "Tìm cạnh trên không có màu vàng. Xoay mặt Trên cho màu trước của nó khớp tâm trước. Nhìn màu còn lại: hướng phải thì sang phải, hướng trái thì sang trái.",
    stuckCases: [
      {
        title: "Cạnh nằm ở hàng giữa nhưng bị ngược",
        fix: "Đặt cạnh đó ở trước-phải, làm công thức sang phải một lần để đẩy nó lên trên, rồi làm lại.",
        alg: "U R U' R' U' F' U F",
      },
      {
        title: "Mặt Trên toàn cạnh có màu vàng",
        fix: "Các cạnh còn thiếu đang kẹt ở hàng giữa. Dùng công thức để đẩy một cạnh lên trên.",
      },
      {
        title: "Tầng 1 bị vỡ",
        fix: "Làm thiếu nước rồi. Nhìn từng nước trên màn hình, đọc câu vần thật chậm nhé.",
      },
    ],
    mask: M_F2L,
    variants: [
      {
        label: "Sang phải ➡️",
        setup: "z2",
        alg: "U R U' R' U' F' U F",
        chunks: ["U R U' R'", "U' F' U F"],
        rhyme: "Trên trái – Phải lên – Trên phải – Phải xuống · Trên phải – Trước trái – Trên trái – Trước phải",
      },
      {
        label: "⬅️ Sang trái",
        setup: "z2",
        alg: "U' L' U L U F U' F'",
        chunks: ["U' L' U L", "U F U' F'"],
        rhyme: "Trên phải – Trái lên – Trên trái – Trái xuống · Trên trái – Trước phải – Trên phải – Trước trái",
      },
    ],
    parentNote:
      "Cạnh tầng giữa. Phải: U R U' R' U' F' U F. Trái: U' L' U L U F U' F'. Chọn cạnh ở U không có màu vàng, AUF cho khớp tâm F trước khi làm.",
  }),
  step({
    id: 5,
    slug: "dau-cong-vang",
    title: "Dấu cộng vàng",
    emoji: "🌟", // ✚ không có ảnh Fluent 3D → dùng sao vàng
    goal: "Làm dấu cộng vàng trên mặt Trên.",
    checkpoint: "Mặt trên có dấu cộng vàng. Các góc chưa cần vàng.",
    setup: "z2",
    alg: "F R U R' U' F'",
    chunks: ["F", "R U R' U'", "F'"],
    rhyme: "Trước xoay phải – Nhảy một bài – Trước xoay trái",
    tip: "Nhìn mặt vàng. Thấy chấm → làm 1 lần. Thấy chữ L → đặt chữ L ở góc trên-trái rồi làm. Thấy đường thẳng → đặt nằm ngang rồi làm.",
    stuckCases: [
      {
        title: "Chỉ có chấm vàng ở giữa",
        fix: "Làm công thức 1 lần là ra chữ L, làm tiếp là ra đường thẳng, rồi ra dấu cộng.",
      },
      {
        title: "Chữ L mãi không thành dấu cộng",
        fix: "Xoay mặt Trên để chữ L nằm ở góc trên-trái, như kim đồng hồ chỉ 9 giờ và 12 giờ.",
      },
      {
        title: "Đường thẳng đứng dọc",
        fix: "Xoay mặt Trên một nấc để đường thẳng nằm ngang rồi làm.",
      },
    ],
    mask: M_YCROSS,
    parentNote:
      "Yellow cross (2-look OLL bước 1): F R U R' U' F'. Chấm → làm, ra L. L ở vị trí UB+UL → làm, ra đường. Đường ngang (UL–UR) → làm, ra dấu cộng.",
  }),
  step({
    id: 6,
    slug: "canh-vang",
    title: "Xếp đúng cạnh vàng",
    emoji: "🔄",
    goal: "Mỗi cạnh vàng khớp màu với tâm bên cạnh.",
    checkpoint: "Dấu cộng vàng còn nguyên, và 4 cạnh vàng đều cùng màu với tâm bên cạnh.",
    setup: "z2",
    alg: "R U R' U R U2 R' U",
    chunks: ["R U R' U", "R U2 R' U"],
    rhyme: "Phải lên – Trên trái – Phải xuống – Trên trái · Phải lên – Trên hai lần – Phải xuống – Trên trái",
    tip: "Xoay mặt Trên tìm 2 cạnh khớp màu. Nếu 2 cạnh khớp nằm kề nhau, cầm để chúng ở SAU và PHẢI rồi làm công thức.",
    stuckCases: [
      {
        title: "Hai cạnh khớp nằm đối diện nhau",
        fix: "Làm công thức 1 lần bất kỳ, rồi xoay tìm lại 2 cạnh khớp kề nhau.",
      },
      {
        title: "Không thấy cạnh nào khớp",
        fix: "Xoay mặt Trên thêm từng nấc. Luôn có ít nhất 1–2 cạnh khớp đấy.",
      },
    ],
    mask: M_YEDGES,
    parentNote:
      "Hoán vị cạnh LL bằng Sune + U: R U R' U R U2 R' U. Hai cạnh đã đúng kề nhau đặt ở B và R. Đối diện → làm 1 lần rồi xét lại.",
  }),
  step({
    id: 7,
    slug: "goc-ve-nha",
    title: "Đưa góc vàng về nhà",
    emoji: "📍",
    goal: "Mỗi góc vàng về đúng nhà, chưa cần mặt vàng ngửa lên.",
    checkpoint: "4 góc vàng đều đúng nhà: 3 màu của góc giống 3 tâm quanh nó.",
    setup: "z2",
    alg: "U R U' L' U R' U' L",
    chunks: ["U R U' L'", "U R' U' L"],
    rhyme: "Trên trái – Phải lên – Trên phải – Trái lên · Trên trái – Phải xuống – Trên phải – Trái xuống",
    tip: "Góc đúng nhà khi 3 màu của nó giống 3 tâm quanh nó. Tìm 1 góc đúng nhà, cầm nó ở trước-phải rồi làm công thức.",
    stuckCases: [
      {
        title: "Không có góc nào đúng nhà",
        fix: "Làm công thức 1 lần ở đâu cũng được, sẽ có 1 góc về đúng nhà.",
      },
      {
        title: "Làm rồi mà góc vẫn chưa về",
        fix: "Giữ nguyên chỗ cầm và làm thêm 1 lần nữa.",
      },
    ],
    parentNote:
      "Hoán vị góc LL (3-cycle): U R U' L' U R' U' L, giữ góc đã đúng ở UFR. Không góc nào đúng → làm 1 lần rồi xét lại.",
  }),
  step({
    id: 8,
    slug: "xoay-goc-vang",
    title: "Xoay góc vàng",
    emoji: "🎉",
    goal: "Xoay từng góc vàng cho mặt vàng ngửa lên. Xong cả khối!",
    checkpoint: "Mỗi mặt chỉ còn một màu. Con đã giải xong cả khối!",
    setup: "z2",
    alg: "R' D' R D R' D' R D U R' D' R D R' D' R D R' D' R D R' D' R D U'",
    chunks: [
      "R' D' R D",
      "R' D' R D",
      "U",
      "R' D' R D",
      "R' D' R D",
      "R' D' R D",
      "R' D' R D",
      "U'",
    ],
    rhyme: "Phải xuống – Dưới trái – Phải lên – Dưới phải",
    tip: "Góc cần xoay để ở trước-phải. Lặp điệu nhảy đến khi màu vàng ngửa lên. Sau đó CHỈ xoay mặt Trên để đưa góc khác tới. KHÔNG xoay cả khối!",
    stuckCases: [
      {
        title: "Đang làm thì khối bị rối hết",
        fix: "Đừng sợ! Đó là bình thường. Cứ làm tiếp, khi mọi góc vàng ngửa lên thì khối tự lành lại.",
      },
      {
        title: "Xong hết góc mà khối vẫn rối",
        fix: "Con đã xoay cả khối giữa chừng. Lần sau chỉ xoay mặt Trên thôi nhé.",
      },
      {
        title: "Gần xong, chỉ lệch mặt Trên",
        fix: "Xoay mặt Trên một hai nấc là xong.",
      },
    ],
    parentNote:
      "Xoay góc LL: góc cần xoay ở UFR, lặp R' D' R D (2 hoặc 4 lần) đến khi vàng lên trên. Chỉ dùng U để đổi góc, không xoay cả khối. Giữa chừng tầng dưới bị xáo là bình thường.",
  }),
];

export const STEP_COUNT = RUBIK_STEPS.length;

export function stepById(id: number): RubikStep | undefined {
  return RUBIK_STEPS.find((s) => s.id === id);
}
