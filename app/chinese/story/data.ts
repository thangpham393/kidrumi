// "Truyện tiếng Trung cho con" — tủ truyện tranh tiếng Trung (绘本) cho bé.
// Nguồn: Drive "TÀI LIỆU TIẾNG TRUNG TỔNG HỢP/1492. TRUYỆN TIẾNG TRUNG CHO CON".
// Ảnh trang/âm thanh/video được nén về public/stories-zh/<id>/ (KHÔNG commit) bằng
// scripts/import-zh-stories.py rồi đẩy lên Supabase Storage (bucket công khai
// "stories-zh") bằng scripts/upload-zh-stories.mjs. Script import ghi kèm
// stories.generated.json (số trang,
// kích thước trang, thời lượng). File này chỉ giữ phần do người soạn: tên truyện,
// pinyin, tên tiếng Việt và nhóm chủ đề. Mốc tự lật trang (theo giọng kể) nằm ở
// stories.cues.json — sinh bằng scripts/zh-stories-cues.py (OCR trang + Whisper).
//
// Thêm truyện mới: khai báo trong script import → chạy import → chạy upload → thêm 1 dòng META.

import gen from "./stories.generated.json";
import cueData from "./stories.cues.json";

export type GroupId = "explore" | "habit" | "heart";

export const GROUPS: { id: GroupId; label: string; icon: string }[] = [
  { id: "explore", label: "Khám phá thế giới", icon: "🌦️" },
  { id: "habit", label: "Thói quen tốt", icon: "🪥" },
  { id: "heart", label: "Cảm xúc & ứng xử", icon: "💛" },
];

type Meta = {
  id: string;
  zh: string; // tên truyện chữ Hán
  py: string; // pinyin tên truyện
  vi: string; // tên tiếng Việt
  group: GroupId;
};

const META: Meta[] = [
  // Khám phá thế giới — thiên nhiên, thời tiết, mùa, tiết khí
  { id: "yu-cong-nali-lai", zh: "雨从哪里来？", py: "Yǔ cóng nǎlǐ lái?", vi: "Mưa từ đâu đến?", group: "explore" },
  { id: "jintian-tianqi", zh: "今天是什么天气？", py: "Jīntiān shì shénme tiānqì?", vi: "Hôm nay thời tiết thế nào?", group: "explore" },
  { id: "yingzi-gen-zhe-wo", zh: "影子为什么老跟着我？", py: "Yǐngzi wèishénme lǎo gēnzhe wǒ?", vi: "Sao cái bóng cứ theo mình?", group: "explore" },
  { id: "renshi-shucai", zh: "认识蔬菜", py: "Rènshi shūcài", vi: "Cùng bé khám phá rau củ", group: "explore" },
  { id: "zhe-shi-shei-de-maozi", zh: "这是谁的帽子？", py: "Zhè shì shéi de màozi?", vi: "Đây là mũ của ai?", group: "explore" },
  { id: "xiaozhu-cang-nar", zh: "小猪藏哪儿了？", py: "Xiǎo zhū cáng nǎr le?", vi: "Heo con trốn ở đâu?", group: "explore" },
  { id: "waipo-hongzao-shu", zh: "外婆家的红枣树", py: "Wàipó jiā de hóngzǎo shù", vi: "Cây táo đỏ nhà bà ngoại", group: "explore" },
  { id: "dashu-shengbing-le", zh: "叶子掉光了，大树是不是生病了？", py: "Yèzi diào guāng le, dà shù shì bu shì shēngbìng le?", vi: "Lá rụng hết, cây to bị ốm à?", group: "explore" },
  { id: "shuye-luo-xialai", zh: "树叶落下来，小树会怎样？", py: "Shùyè luò xiàlái, xiǎo shù huì zěnyàng?", vi: "Lá rơi rồi, cây nhỏ sẽ ra sao?", group: "explore" },
  { id: "li-dong", zh: "什么是立冬？", py: "Shénme shì Lìdōng?", vi: "Lập Đông là gì?", group: "explore" },
  { id: "dongtian-yao-lai-le", zh: "冬天要来了", py: "Dōngtiān yào lái le", vi: "Mùa đông sắp đến rồi", group: "explore" },
  { id: "xiao-xue", zh: "什么是小雪？", py: "Shénme shì Xiǎoxuě?", vi: "Tiết Tiểu Tuyết là gì?", group: "explore" },
  { id: "xiao-laoshu-guo-dong", zh: "小老鼠过冬", py: "Xiǎo lǎoshǔ guò dōng", vi: "Chuột nhỏ đón mùa đông", group: "explore" },

  // Thói quen tốt — ăn ngủ, vệ sinh, dọn dẹp, an toàn, tiền bạc
  { id: "wei-shenme-wushui", zh: "为什么要午睡？", py: "Wèishénme yào wǔshuì?", vi: "Tại sao phải ngủ trưa?", group: "habit" },
  { id: "tuola-huai-xiguan", zh: "拖拉是坏习惯", py: "Tuōlā shì huài xíguàn", vi: "Lề mề là thói quen xấu", group: "habit" },
  { id: "baohu-xiao-yanjing", zh: "保护小眼睛", py: "Bǎohù xiǎo yǎnjing", vi: "Bảo vệ đôi mắt nhỏ", group: "habit" },
  { id: "bu-keyi-chaoxiao-bieren", zh: "不可以嘲笑别人", py: "Bù kěyǐ cháoxiào biérén", vi: "Không được chê cười người khác", group: "heart" },
  { id: "yuandan-jie-gushi", zh: "元旦节的故事", py: "Yuándàn jié de gùshi", vi: "Câu chuyện về ngày đầu năm mới", group: "explore" },
  { id: "wode-mofa-shengdan-shu", zh: "我的魔法圣诞树", py: "Wǒ de mófǎ shèngdàn shù", vi: "Cây thông Noel phép thuật của em", group: "explore" },
  { id: "zuixiao-shengdan-liwu", zh: "最小的圣诞礼物", py: "Zuì xiǎo de shèngdàn lǐwù", vi: "Món quà Giáng sinh nhỏ nhất", group: "heart" },
  { id: "qiutian-shenme-yanse", zh: "秋天是什么颜色的", py: "Qiūtiān shì shénme yánsè de", vi: "Mùa thu có màu gì?", group: "explore" },
  { id: "chengshi-zui-zhongyao", zh: "诚实比什么都重要", py: "Chéngshí bǐ shénme dōu zhòngyào", vi: "Trung thực quan trọng hơn tất cả", group: "heart" },
  { id: "xiao-mayi-fannao", zh: "小蚂蚁的烦恼", py: "Xiǎo mǎyǐ de fánnǎo", vi: "Nỗi phiền muộn của chú kiến nhỏ", group: "heart" },
  { id: "dongtian-xin-pengyou", zh: "冬天的新朋友", py: "Dōngtiān de xīn péngyou", vi: "Người bạn mới của mùa đông", group: "explore" },
  { id: "ai-fa-piqi-xiao-konglong", zh: "爱发脾气的小恐龙", py: "Ài fā píqi de xiǎo kǒnglóng", vi: "Chú khủng long nhỏ hay nổi nóng", group: "heart" },
  { id: "ai-chi-lingshi-xiaozhu-2", zh: "爱吃零食的小猪", py: "Ài chī língshí de xiǎo zhū", vi: "Chú heo nhỏ thích ăn vặt", group: "habit" },
  { id: "xuedi-jiaoyin", zh: "雪地里的脚印", py: "Xuědì li de jiǎoyìn", vi: "Những dấu chân trên tuyết", group: "explore" },
  { id: "xiaozhu-lulu-zaofan", zh: "小猪噜噜的早饭", py: "Xiǎo zhū Lūlu de zǎofàn", vi: "Bữa sáng của heo con Lulu", group: "habit" },
  { id: "ai-chi-lingshi-xiaozhu", zh: "爱吃零食的小猪", py: "Ài chī língshí de xiǎo zhū", vi: "Heo con thích ăn vặt", group: "habit" },
  { id: "ai-chi-tang-xiao-hema", zh: "爱吃糖的小河马", py: "Ài chī táng de xiǎo hémǎ", vi: "Hà mã con thích ăn kẹo", group: "habit" },
  { id: "xiao-hema-chouchou-zuiba", zh: "小河马的臭臭嘴巴", py: "Xiǎo hémǎ de chòuchòu zuǐba", vi: "Cái miệng hôi của hà mã con", group: "habit" },
  { id: "bu-neng-langfei-shiwu", zh: "不能浪费食物", py: "Bù néng làngfèi shíwù", vi: "Không được lãng phí thức ăn", group: "habit" },
  { id: "zangzang-zhu", zh: "脏脏猪和脏脏怪", py: "Zāngzāng zhū hé zāngzāng guài", vi: "Heo lấm lem và quái vật bẩn", group: "habit" },
  { id: "ai-moceng-hengheng", zh: "爱磨蹭的哼哼", py: "Ài móceng de Hēngheng", vi: "Hengheng lề mề", group: "habit" },
  { id: "dudu-paopao-tu", zh: "嘟嘟和泡泡兔", py: "Dūdu hé Pàopao Tù", vi: "Dudu và thỏ Paopao dọn đồ chơi", group: "habit" },
  { id: "song-wanju-hui-jia", zh: "送玩具回家", py: "Sòng wánjù huí jiā", vi: "Đưa đồ chơi về nhà", group: "habit" },
  { id: "ziji-dongxi-ziji-shou", zh: "自己的东西自己收", py: "Zìjǐ de dōngxi zìjǐ shōu", vi: "Đồ của mình, mình tự dọn", group: "habit" },
  { id: "xiaotu-wazi-dian", zh: "小兔子的袜子店", py: "Xiǎo tùzi de wàzi diàn", vi: "Cửa hàng tất của thỏ nhỏ", group: "habit" },
  { id: "xiaotu-guo-malu", zh: "小兔过马路", py: "Xiǎo tù guò mǎlù", vi: "Thỏ con qua đường", group: "habit" },
  { id: "bu-neng-shenme-dou-mai", zh: "不能什么都买", py: "Bù néng shénme dōu mǎi", vi: "Không phải thứ gì cũng mua", group: "habit" },
  { id: "wo-you-yinhangka", zh: "我有自己的银行卡", py: "Wǒ yǒu zìjǐ de yínhángkǎ", vi: "Con có thẻ ngân hàng riêng", group: "habit" },

  // Cảm xúc & ứng xử — tự tin, kiên nhẫn, bạn bè, gia đình
  { id: "bu-xiang-shang-youeryuan", zh: "不想上幼儿园的小兔子", py: "Bù xiǎng shàng yòu'éryuán de xiǎo tùzi", vi: "Thỏ con không muốn đi mẫu giáo", group: "heart" },
  { id: "wo-bu-hui-ke-yi-xue", zh: "我不会，我可以学", py: "Wǒ bú huì, wǒ kěyǐ xué", vi: "Con chưa biết, con có thể học", group: "heart" },
  { id: "bu-gan-pa-shu-woniu", zh: "不敢爬树的小蜗牛", py: "Bù gǎn pá shù de xiǎo wōniú", vi: "Ốc sên con không dám leo cây", group: "heart" },
  { id: "man-yidian-mei-guanxi", zh: "慢一点没关系", py: "Màn yìdiǎn méi guānxi", vi: "Chậm một chút cũng không sao", group: "heart" },
  { id: "bu-yao-ji-manman-shuo", zh: "不要急，慢慢地说", py: "Bú yào jí, mànmàn de shuō", vi: "Đừng vội, nói từ từ thôi", group: "heart" },
  { id: "ku-bu-neng-jiejue-wenti", zh: "哭不能解决任何问题", py: "Kū bù néng jiějué rènhé wèntí", vi: "Khóc không giải quyết được gì", group: "heart" },
  { id: "bei-jujue-ye-mei-guanxi", zh: "被拒绝也没关系", py: "Bèi jùjué yě méi guānxi", vi: "Bị từ chối cũng không sao", group: "heart" },
  { id: "bieren-dongxi-bu-neng-na", zh: "别人的东西不能拿", py: "Biérén de dōngxi bù néng ná", vi: "Không lấy đồ của người khác", group: "heart" },
  { id: "bu-yao-gen-moshengren-zou", zh: "不要跟陌生人走", py: "Bú yào gēn mòshēngrén zǒu", vi: "Không đi theo người lạ", group: "heart" },
  { id: "xiao-laohu-fannao", zh: "小老虎的烦恼", py: "Xiǎo lǎohǔ de fánnǎo", vi: "Nỗi phiền muộn của hổ con", group: "heart" },
  { id: "xiaoyang-fannao", zh: "小羊的烦恼", py: "Xiǎo yáng de fánnǎo", vi: "Nỗi phiền muộn của cừu con", group: "heart" },
  { id: "da-he-xiao", zh: "大和小", py: "Dà hé xiǎo", vi: "To và nhỏ", group: "heart" },
  { id: "women-dou-hen-bang", zh: "我们都很棒", py: "Wǒmen dōu hěn bàng", vi: "Chúng mình đều rất giỏi", group: "heart" },
  { id: "congming-xiao-ciwei", zh: "聪明的小刺猬", py: "Cōngming de xiǎo cìwei", vi: "Nhím con thông minh", group: "heart" },
  { id: "liu-yi-zhi-erduo", zh: "留一只耳朵等爸爸", py: "Liú yì zhī ěrduo děng bàba", vi: "Để dành một tai chờ bố về", group: "heart" },
];

// ---- Ghép với dữ liệu sinh tự động ----

type Size = [number, number];
type GenEntry = {
  plain?: Size[];
  py?: Size[];
  audio?: number;
  video?: number;
  cover: Size;
};

export type PageVariant = "plain" | "py";

export type ZhStory = Meta & {
  base: string; // <CDN>/<id>
  cover: string;
  coverSize: Size;
  /** Trang theo từng bản: "plain" (chữ Hán) và/hoặc "py" (có pinyin). */
  pages: Partial<Record<PageVariant, { src: string; w: number; h: number }[]>>;
  audio?: { src: string; dur: number };
  /** Mốc tự lật trang theo giọng kể: giây bắt đầu của từng trang, theo từng bản. */
  cues: Partial<Record<PageVariant, number[]>>;
  video?: { src: string; poster: string; dur: number };
};

const GEN = gen as unknown as Record<string, GenEntry>;
const CUES = cueData as unknown as Record<string, Partial<Record<PageVariant, number[]>>>;

// Gốc tệp trên Supabase Storage (public bucket, có CDN + cache 1 năm).
const CDN = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/stories-zh`;

function build(m: Meta): ZhStory | null {
  const g = GEN[m.id];
  if (!g) return null; // chưa chạy import cho truyện này → ẩn khỏi tủ
  const base = `${CDN}/${m.id}`;
  const pages: ZhStory["pages"] = {};
  for (const v of ["plain", "py"] as const) {
    const list = g[v];
    if (list?.length) {
      pages[v] = list.map(([w, h], i) => ({
        src: `${base}/${v}/${String(i + 1).padStart(2, "0")}.webp`,
        w,
        h,
      }));
    }
  }
  return {
    ...m,
    base,
    cover: `${base}/cover.webp`,
    coverSize: g.cover,
    pages,
    audio: g.audio ? { src: `${base}/audio.mp3`, dur: g.audio } : undefined,
    cues: CUES[m.id] ?? {},
    video: g.video
      ? { src: `${base}/video.mp4`, poster: `${base}/poster.webp`, dur: g.video }
      : undefined,
  };
}

export const ZH_STORIES: ZhStory[] = META.map(build).filter(
  (s): s is ZhStory => s !== null,
);

export const zhStoryById = (id: string) => ZH_STORIES.find((s) => s.id === id);

export const pageCount = (s: ZhStory) =>
  Math.max(s.pages.plain?.length ?? 0, s.pages.py?.length ?? 0);

export const hasBook = (s: ZhStory) => pageCount(s) > 0;

/** Truyện kế tiếp trong tủ (vòng lại đầu khi hết). */
export function nextStory(id: string): ZhStory {
  const i = ZH_STORIES.findIndex((s) => s.id === id);
  return ZH_STORIES[(i + 1) % ZH_STORIES.length];
}

export function fmtDur(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
