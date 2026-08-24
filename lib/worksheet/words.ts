// Kho từ cho các phiếu chữ (ô chữ, tìm từ, xáo chữ, chính tả, nối từ).
// Quy ước: `w` viết HOA, KHÔNG dấu cách (để xếp vào lưới ô chữ được),
// `clue` là gợi ý tiếng Việt ngắn cho bé.

export type WordItem = { w: string; clue: string };
export type Topic = { id: string; label: string; words: WordItem[] };

export const topics: Topic[] = [
  {
    id: "dong-vat",
    label: "Động vật",
    words: [
      { w: "MÈO", clue: "Con vật kêu meo meo" },
      { w: "CHÓ", clue: "Con vật giữ nhà, kêu gâu gâu" },
      { w: "GÀ", clue: "Con vật gáy ò ó o buổi sáng" },
      { w: "VỊT", clue: "Con vật bơi ao, kêu cạp cạp" },
      { w: "CÁ", clue: "Con vật sống dưới nước, có vây" },
      { w: "VOI", clue: "Con vật to nhất, có vòi dài" },
      { w: "HỔ", clue: "Chúa tể rừng xanh, lông vằn" },
      { w: "THỎ", clue: "Con vật tai dài, thích ăn cà rốt" },
      { w: "KHỈ", clue: "Con vật leo cây, thích ăn chuối" },
      { w: "RÙA", clue: "Con vật bò chậm, có mai cứng" },
      { w: "ONG", clue: "Con vật nhỏ làm ra mật" },
      { w: "BƯỚM", clue: "Con vật có cánh đẹp, bay quanh hoa" },
    ],
  },
  {
    id: "trai-cay",
    label: "Trái cây",
    words: [
      { w: "CAM", clue: "Quả tròn màu cam, vắt ra nước" },
      { w: "XOÀI", clue: "Quả chín vàng, thơm và ngọt" },
      { w: "NHO", clue: "Quả nhỏ mọc thành chùm" },
      { w: "TÁO", clue: "Quả tròn đỏ, giòn ngọt" },
      { w: "CHUỐI", clue: "Quả dài màu vàng, khỉ rất thích" },
      { w: "DỪA", clue: "Quả trên cây cao, bên trong có nước" },
      { w: "MÍT", clue: "Quả to, vỏ có gai, múi vàng" },
      { w: "ỔI", clue: "Quả xanh giòn, nhiều hạt" },
      { w: "DƯA", clue: "Quả to ruột đỏ, ăn mát ngày hè" },
      { w: "LÊ", clue: "Quả giống táo nhưng thon dài" },
    ],
  },
  {
    id: "do-dung",
    label: "Đồ dùng học tập",
    words: [
      { w: "BÚT", clue: "Đồ dùng để viết" },
      { w: "VỞ", clue: "Quyển để bé viết bài" },
      { w: "SÁCH", clue: "Quyển để bé đọc" },
      { w: "THƯỚC", clue: "Đồ dùng để kẻ đường thẳng" },
      { w: "TẨY", clue: "Đồ dùng xoá vết bút chì" },
      { w: "CẶP", clue: "Đồ dùng đựng sách vở đi học" },
      { w: "BẢNG", clue: "Cô giáo viết bài lên đây" },
      { w: "PHẤN", clue: "Viên nhỏ dùng viết lên bảng" },
      { w: "KÉO", clue: "Đồ dùng để cắt giấy" },
      { w: "HỒ", clue: "Dùng để dán giấy" },
    ],
  },
  {
    id: "mau-sac",
    label: "Màu sắc",
    words: [
      { w: "ĐỎ", clue: "Màu của quả cà chua chín" },
      { w: "XANH", clue: "Màu của lá cây" },
      { w: "VÀNG", clue: "Màu của ông mặt trời" },
      { w: "TÍM", clue: "Màu của quả nho" },
      { w: "NÂU", clue: "Màu của thân cây" },
      { w: "HỒNG", clue: "Màu của hoa đào" },
      { w: "ĐEN", clue: "Màu của ban đêm" },
      { w: "TRẮNG", clue: "Màu của đám mây" },
      { w: "XÁM", clue: "Màu của trời sắp mưa" },
    ],
  },
  {
    id: "gia-dinh",
    label: "Gia đình",
    words: [
      { w: "BỐ", clue: "Người đàn ông sinh ra bé" },
      { w: "MẸ", clue: "Người phụ nữ sinh ra bé" },
      { w: "ÔNG", clue: "Bố của bố hoặc mẹ" },
      { w: "BÀ", clue: "Mẹ của bố hoặc mẹ" },
      { w: "ANH", clue: "Con trai lớn hơn bé trong nhà" },
      { w: "CHỊ", clue: "Con gái lớn hơn bé trong nhà" },
      { w: "EM", clue: "Bạn nhỏ hơn bé trong nhà" },
      { w: "CÔ", clue: "Em gái của bố" },
      { w: "CHÚ", clue: "Em trai của bố" },
    ],
  },
  {
    id: "co-the",
    label: "Cơ thể bé",
    words: [
      { w: "TAY", clue: "Bộ phận dùng để cầm nắm" },
      { w: "CHÂN", clue: "Bộ phận dùng để đi lại" },
      { w: "MẮT", clue: "Bộ phận dùng để nhìn" },
      { w: "MŨI", clue: "Bộ phận dùng để ngửi" },
      { w: "TAI", clue: "Bộ phận dùng để nghe" },
      { w: "MIỆNG", clue: "Bộ phận dùng để nói và ăn" },
      { w: "TÓC", clue: "Mọc trên đầu, gội bằng dầu gội" },
      { w: "RĂNG", clue: "Dùng để nhai, phải đánh mỗi ngày" },
      { w: "ĐẦU", clue: "Phần trên cùng của cơ thể" },
    ],
  },
  {
    id: "en-animals",
    label: "Tiếng Anh — Animals",
    words: [
      { w: "CAT", clue: "Con mèo" },
      { w: "DOG", clue: "Con chó" },
      { w: "BIRD", clue: "Con chim" },
      { w: "FISH", clue: "Con cá" },
      { w: "LION", clue: "Con sư tử" },
      { w: "BEAR", clue: "Con gấu" },
      { w: "DUCK", clue: "Con vịt" },
      { w: "FROG", clue: "Con ếch" },
      { w: "HORSE", clue: "Con ngựa" },
      { w: "MOUSE", clue: "Con chuột" },
    ],
  },
  {
    id: "en-school",
    label: "Tiếng Anh — School",
    words: [
      { w: "BOOK", clue: "Quyển sách" },
      { w: "PEN", clue: "Cây bút" },
      { w: "RULER", clue: "Cái thước" },
      { w: "BAG", clue: "Cái cặp" },
      { w: "DESK", clue: "Cái bàn học" },
      { w: "CHAIR", clue: "Cái ghế" },
      { w: "CLASS", clue: "Lớp học" },
      { w: "PAPER", clue: "Tờ giấy" },
      { w: "GLUE", clue: "Keo dán" },
      { w: "CHALK", clue: "Viên phấn" },
    ],
  },
];

export const topicById = (id: string) =>
  topics.find((t) => t.id === id) ?? topics[0];

/** Bộ cặp từ cho phiếu "Nối từ". */
export type PairSet = { id: string; label: string; pairs: [string, string][] };

export const pairSets: PairSet[] = [
  {
    id: "trai-nghia",
    label: "Từ trái nghĩa",
    pairs: [
      ["CAO", "THẤP"],
      ["TO", "NHỎ"],
      ["DÀI", "NGẮN"],
      ["NÓNG", "LẠNH"],
      ["SÁNG", "TỐI"],
      ["NHANH", "CHẬM"],
      ["MỚI", "CŨ"],
      ["VUI", "BUỒN"],
      ["NẶNG", "NHẸ"],
      ["TRÊN", "DƯỚI"],
    ],
  },
  {
    id: "tieng-keu",
    label: "Con vật — tiếng kêu",
    pairs: [
      ["MÈO", "MEO MEO"],
      ["CHÓ", "GÂU GÂU"],
      ["GÀ TRỐNG", "Ò Ó O"],
      ["VỊT", "CẠP CẠP"],
      ["BÒ", "ÙM BÒ"],
      ["ẾCH", "ỘP ỘP"],
      ["CHIM", "RÍU RÍT"],
      ["ONG", "VO VE"],
    ],
  },
  {
    id: "viet-anh",
    label: "Tiếng Việt — Tiếng Anh",
    pairs: [
      ["CON MÈO", "CAT"],
      ["CON CHÓ", "DOG"],
      ["QUẢ TÁO", "APPLE"],
      ["QUYỂN SÁCH", "BOOK"],
      ["MÀU ĐỎ", "RED"],
      ["NGÔI NHÀ", "HOUSE"],
      ["MẶT TRỜI", "SUN"],
      ["NGÔI SAO", "STAR"],
      ["CON CÁ", "FISH"],
      ["CÁI CÂY", "TREE"],
    ],
  },
  {
    id: "so-chu",
    label: "Số — chữ số",
    pairs: [
      ["1", "MỘT"],
      ["2", "HAI"],
      ["3", "BA"],
      ["4", "BỐN"],
      ["5", "NĂM"],
      ["6", "SÁU"],
      ["7", "BẢY"],
      ["8", "TÁM"],
      ["9", "CHÍN"],
      ["10", "MƯỜI"],
    ],
  },
];

export const pairSetById = (id: string) =>
  pairSets.find((p) => p.id === id) ?? pairSets[0];

/** Tách danh sách từ ba mẹ tự nhập (xuống dòng hoặc dấu phẩy). */
export function parseCustomWords(raw: string): WordItem[] {
  return raw
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      // Cho phép "TỪ = gợi ý" hoặc "TỪ | gợi ý".
      const [w, ...rest] = s.split(/[=|]/);
      return {
        w: w.trim().toUpperCase(),
        clue: rest.join(" ").trim() || "Gợi ý: ______",
      };
    })
    .filter((it) => it.w.length > 1);
}
