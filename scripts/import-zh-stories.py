#!/usr/bin/env python3
"""Nhập bộ "Truyện tiếng Trung cho con" từ Google Drive vào KATKID.

Nguồn: Drive/TÀI LIỆU TIẾNG TRUNG TỔNG HỢP/1492. TRUYỆN TIẾNG TRUNG CHO CON/<thư mục truyện>
Mỗi truyện có thể gồm: PDF bản thường (plain), PDF bản có pinyin (py), 1 file âm thanh,
hoặc 1 video MP4.

Đầu ra (nén gọn cho web):
  public/stories-zh/<id>/plain/NN.webp   trang bản thường (rộng 760px)
  public/stories-zh/<id>/py/NN.webp      trang bản có pinyin
  public/stories-zh/<id>/cover.webp      ảnh bìa nhỏ (rộng 360px) cho thư viện
  public/stories-zh/<id>/audio.mp3       giọng kể (mono 48kbps)
  public/stories-zh/<id>/video.mp4       video (540p, H.264)
  app/chinese/story/stories.generated.json  số trang + kích thước + thời lượng

Thêm truyện mới: thêm 1 dòng vào STORIES bên dưới + khai báo tên/nhóm trong
app/chinese/story/data.ts, rồi chạy lại:  python3 scripts/import-zh-stories.py [id ...]
(truyện đã có đầu ra sẽ được bỏ qua trừ khi truyền --force).
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image

SRC = os.path.expanduser(
    "~/Library/CloudStorage/GoogleDrive-hieusachtienghoa@gmail.com/Drive của tôi/"
    "TÀI LIỆU TIẾNG TRUNG TỔNG HỢP/1492. TRUYỆN TIẾNG TRUNG CHO CON"
)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "stories-zh")
MANIFEST = os.path.join(ROOT, "app", "chinese", "story", "stories.generated.json")

PAGE_W = 760
COVER_W = 360

# id, thư mục, pdf thường, pdf pinyin, âm thanh, video
STORIES = [
    ("yu-cong-nali-lai", "30. 雨从哪里来？– MƯA TỪ ĐÂU ĐẾN_ ", "雨从哪里来.pdf", None, "Generated Audio November 15, 2026 - 3_17PM.wav", None),
    ("wei-shenme-wushui", "31.为什么要午睡？– TẠI SAO PHẢI NGỦ TRƯA", "2.pdf", "为什么要午睡_có_pinyin.pdf", "Generated Audio November 16, 2026 - 7_04AM.wav", None),
    ("xiao-xue", "34. 小雪", "儿童绘本故事《什么是小雪》.pdf", "什么是小雪_带拼音.pdf", "什么是小雪.MP3", None),
    ("bu-xiang-shang-youeryuan", "《不想上幼儿园的小兔子》", None, "Tho_con_khong_muon_di_mau_giao_co_pinyinok.pdf", "Generated Audio November 09, 2026 - 11_28AM.wav", None),
    ("li-dong", "《什么是立冬？》", "儿童绘本故事《什么是立冬》_.pdf", "什么是立冬_có_pinyin.pdf", "Generated Audio November 04, 2026 - 10_29AM.wav", None),
    ("xiao-laohu-fannao", "《小老虎的烦恼》 (Nỗi phiền muộn của chú hổ con)", "小老虎的烦恼.pdf", "小老虎的烦恼_có_pinyin .pdf", "Generated Audio November 10, 2026 - 11_45AM.wav", None),
    ("yingzi-gen-zhe-wo", "《影子为什么老跟着我》", "原创绘本故事《影子为什么老跟着我》_1_六月小世界_来自小红书网页版.pdf", "影子为什么老跟着我_có_pinyin.pdf", "Generated Audio November 03, 2026 - 10_33AM.wav", None),
    ("ai-chi-lingshi-xiaozhu", "《爱吃零食的小猪》", "原创绘本_爱吃零食的小猪_1_阿星麻麻.pdf", "Ai_chi_ling_shi_de_xiao_zhu_Pinyin.pdf", "Generated Audio October 30, 2026 - 11_11AM.wav", None),
    ("waipo-hongzao-shu", "【外婆家的红枣树】_1_葫芦", None, "儿童拼音绘本【外婆家的红枣树】_1_葫芦_来自小红书网页版.pdf", "外婆家的红树.wav", None),
    ("bu-gan-pa-shu-woniu", "不敢爬树的小蜗牛 (Chú ốc sên không dám leo cây)", "原创绘本_不敢爬树的小蜗牛~.pdf", "不敢爬树的小蜗牛_có_pinyin.pdf", "Generated Audio November 05, 2026 - 12_12PM.wav", None),
    ("bu-neng-shenme-dou-mai", "不能什么都买 – KHÔNG PHẢI THỨ GÌ CŨNG MUA", "儿童绘本故事《不能什么都买》_.pdf", "不能什么都买_có_pinyin.pdf", "1125.MP3", None),
    ("bu-neng-langfei-shiwu", "不能浪费食物 – KHÔNG ĐƯỢC LÃNG PHÍ THỨC ĂN", "儿童绘本故事《不能浪费食物》.pdf", "不能浪费食物_có_pinyin_v2.pdf", "1120.MP3", None),
    ("bu-yao-ji-manman-shuo", "不要急 慢慢地说", "推荐绘本《不要急 慢慢地说》.pdf", None, "不要急 慢慢地说.wav", None),
    ("jintian-tianqi", "今天是什么天气？》", "今天是什么天气？.pdf", "Hom_nay_thoi_tiet_the_nao_pinyin.pdf", "Generated Audio November 12, 2026 - 9_49AM.wav", None),
    ("xiaozhu-lulu-zaofan", "儿童拼音绘本【小猪噜噜的早饭】_5_葫芦", None, "【小猪噜噜的早饭】_1_葫芦.pdf", "Generated Audio September 27, 2026 - 10_11AM.wav", None),
    ("dongtian-yao-lai-le", "冬天要来了 ", "1.pdf", "冬天要来了_có_pinyin.pdf", "Generated Audio November 14, 2026 - 1_41PM.wav", None),
    ("bieren-dongxi-bu-neng-na", "别人的东西不能拿", "儿童绘本故事《别人的东西不能拿》_1_妮妮绘本馆_来自小红书网页版.pdf", "别人的东西不能拿_有拼音.pdf", "Generated Audio November 18, 2026 - 11_54AM.wav", None),
    ("dashu-shengbing-le", "叶子掉光了,大树是不是生病了_", "儿童绘本《大树是不是生病了》_1_朵朵兔讲故事_来自小红书网页版.pdf", "Da_shu_Pinyin_trang_1-10.pdf", "Generated Audio October 31, 2026 - 7_42PM.wav", None),
    ("ku-bu-neng-jiejue-wenti", "哭不能解决任何问题", "儿童绘本故事《哭不能解决任何问题》_1_.pdf", "哭不能解决任何问题_拼音绘本 PINYIN.pdf", "Generated Audio November 08, 2026 - 9_05AM.wav", None),
    ("dudu-paopao-tu", "嘟嘟和泡泡兔 – 整理玩具好习惯", "嘟嘟和泡泡兔_拼音绘本..pdf", "嘟嘟和泡泡兔_拼音绘本pinyin.pdf", "Generated Audio November 11, 2026 - 6_42AM.wav", None),
    ("da-he-xiao", "大和小", "儿童绘本故事《大和小》_1_圆圆故事绘本_来自小红书网页版.pdf", "Truyen_大_va_小__Them_Pinyin.pdf", "Generated Audio October 27, 2026 - 2_06PM.wav", None),
    ("xiaotu-wazi-dian", "小兔子的袜子店 – CỬA HÀNG TẤT CỦA THỎ NHỎ", "儿童绘本故事《小兔子的袜子店》.pdf", "小兔子的袜子店_có_pinyin.pdf", "1127.MP3", None),
    ("xiaotu-guo-malu", "小兔过马路", None, "小兔子过马路.pdf", "Generated Audio October 25, 2026 - 10_50AM.wav", None),
    ("xiao-hema-chouchou-zuiba", "小河马的臭臭嘴巴", None, None, None, "小河马的臭臭嘴巴.mp4"),
    ("xiaozhu-cang-nar", "小猪藏哪儿了？", "anh-đã gộp.pdf", None, None, "xiao zhu.mp4"),
    ("xiaoyang-fannao", "小羊的烦恼", "小羊的烦恼.pdf", "Tieu_Duong_Phien_Nao_pinyin.pdf", "Generated Audio November 17, 2026 - 9_03AM.wav", None),
    ("xiao-laoshu-guo-dong", "小老鼠过冬  CHÚ CHUỘT NHỎ ĐÓN MÙA ĐÔNG", None, "小老鼠过冬_có_pinyin.pdf", "Generated Audio November 24, 2026 - 1_08PM.wav", None),
    ("man-yidian-mei-guanxi", "慢一点没关系 ", "儿童绘本故事《慢一点没关系》_ .pdf", "慢一点没关系_拼音版.pdf", "Generated Audio November 13, 2026 - 9_14AM.wav", None),
    ("wo-bu-hui-ke-yi-xue", "我不会，我可以学", "儿童故事：我不会，我可以学_1_momo的绘本魔法屋_来自小红书网页版.pdf", "我不会，我可以学 pinyin.pdf", "Generated Audio October 21, 2026 - 10_23AM.wav", None),
    ("women-dou-hen-bang", "我们都很棒", "原创儿童绘本｜《我们都很棒》自己很棒_1_老焦画故事_来自小红书网页版.pdf", "Truyen_tranh_11_trang_Pinyin_phan_rieng_ben_duoi.pdf", "Generated Audio October 29, 2026 - 2_20PM.wav", None),
    ("wo-you-yinhangka", "我有自己的银行卡", "儿童绘本故事_我有自己的银行卡_1_小故事大道理一起成长_来自小红书网页版.pdf", None, "Generated Audio October 01, 2026 - 11_46AM.wav", None),
    ("shuye-luo-xialai", "树叶落下来，小树会怎样？", "树叶落下来，小树会怎样｜和孩子观察秋天_1_灵犀启蒙_来自小红书网页版.pdf", "树叶落下来_小树会怎样_có_pinyin.pdf", "Generated Audio November 23, 2026 - 2_35PM.wav", None),
    ("ai-chi-tang-xiao-hema", "爱吃糖的小河马", "原创绘本_爱吃糖的小河马 护牙健康启蒙_.pdf", "爱吃糖的小河马_有拼音 ok.pdf", "Generated Audio November 06, 2026 - 11_50AM.wav", None),
    ("ai-moceng-hengheng", "爱磨蹭的哼哼", None, "儿童拼音绘本【爱磨蹭的哼哼】_1_葫芦_来自小红书网页版.pdf", "Generated Audio October 20, 2026 - 2_48PM.wav", None),
    ("liu-yi-zhi-erduo", "留一只耳朵等爸爸_", "睡前绘本｜留一只耳朵，等爸爸回家_1_疯狂朵朵兔_来自小红书网页版 (1).pdf", "留一只耳朵等爸爸_拼音版.pdf", "Generated Audio November 02, 2026 - 2_15PM.wav", None),
    ("congming-xiao-ciwei", "聪明的小刺猬", "思维启蒙动脑筋~原创绘本_聪明的小刺猬_1_pdf.pdf", "聪明的小刺猬_有拼音.pdf", "Generated Audio November 07, 2026 - 10_46AM.wav", None),
    ("zangzang-zhu", "脏脏猪和脏脏怪_1_葫芦.", None, "儿童拼音绘本【脏脏猪和脏脏怪】_1_葫芦.pdf", "0925.mp3", None),
    ("ziji-dongxi-ziji-shou", "自己的东西自己收 – ĐỒ CỦA MÌNH, MÌNH TỰ DỌN", "儿童绘本故事《自己的东西自己收》.pdf", "自己的东西自己收_有拼音.pdf", "1126.MP3", None),
    ("bei-jujue-ye-mei-guanxi", "被拒绝也没关系。", "《被拒绝也没关系》.pdf", None, "被拒绝也没关系.wav", None),
    ("renshi-shucai", "认识蔬菜 – CÙNG BÉ KHÁM PHÁ THẾ GIỚI RAU CỦ", "儿童绘本《认识蔬菜》 _ 幼儿园公开课ppt课件_1_晓悠绘本馆_来自小红书网页版.pdf", "认识蔬菜_有拼音.pdf", "1128.MP3", None),
    ("zhe-shi-shei-de-maozi", "这是谁的帽子", None, "这是谁的帽子_có_pinyin.pdf", "Generated Audio November 22, 2026 - 4_55PM.wav", None),
    ("song-wanju-hui-jia", "送玩具回家", None, "儿童拼音绘本【送玩具回家】_1_葫芦_来自小红书网页版 (2).pdf", "Generated Audio September 28, 2026 - 8_05AM.wav", None),
    ("bu-yao-gen-moshengren-zou", "不要跟陌生人走 – KHÔNG ĐI THEO NGƯỜI LẠ", "绘本故事《不要跟陌生人走》_.pdf", "不要跟陌生人走_有拼音.pdf", "不要跟陌生人走 – KHÔNG ĐI THEO NGƯỜI LẠ.mp3", None),
    ("tuola-huai-xiguan", "拖拉是坏习惯 ", "拖拉是坏习惯 .pdf", "Tro_keo_la_thoi_quen_xau_co_pinyin.pdf", "1130.MP3", None),
    ("baohu-xiao-yanjing", "保护小眼睛 – BẢO VỆ ĐÔI MẮT NHỎ", "儿童绘本故事《保护小眼睛》_.pdf", "保护小眼睛_có_pinyin.pdf", "1201.MP3", None),
    ("bu-keyi-chaoxiao-bieren", "不可以嘲笑别人 ", None, "不可以嘲笑别人_拼音版 (1).pdf", "4f65c228-c03a-4086-918e-862f6e8d74a3.wav", None),
    ("yuandan-jie-gushi", "元旦节的故事》– CÂU CHUYỆN VỀ NGÀY ĐẦU NĂM MỚI", "幼儿园公开课ppt _ pdf.pdf", "Nguyen_Dan_Jie_De_Gu_Shi_co_Pinyin.pdf", "1204 (1).MP3", None),
    ("wode-mofa-shengdan-shu", "我的魔法圣诞树", "儿童绘本故事：我的魔法圣诞树_.pdf", "我的魔法圣诞树_有拼音.pdf", "audio.wav", None),
    ("zuixiao-shengdan-liwu", "最小的圣诞礼物 ", "圣诞的小盒子里，怎么装得下一座桥？_.pdf", "最小的圣诞礼物_có_pinyin.pdf", "362320b4-1f59-4594-b09c-3a4e64dc5f0c.wav", None),
    ("qiutian-shenme-yanse", "秋天是什么颜色的 – MÙA THU CÓ MÀU GÌ_", "《秋天是什么颜色的》_1.pdf", "Mua_thu_co_mau_gi_co_pinyin.pdf", "秋天是什么颜色的 – MÙA THU CÓ MÀU GÌ_ .wav", None),
    ("chengshi-zui-zhongyao", "诚实比什么都重要", None, "诚实比什么都重要_有拼音.pdf", "1206(1).MP3", None),
    ("xiao-mayi-fannao", " 小蚂蚁的烦恼 – NỖI PHIỀN MUỘN CỦA CHÚ KIẾN NHỎ", None, "小蚂蚁的烦恼_có_pinyin.pdf", "f369e0b5-c0e5-41f5-b858-0e937ceef7c5.wav", None),
    ("dongtian-xin-pengyou", "冬天的新朋友 – NGƯỜI BẠN MỚI CỦA MÙA ĐÔNG", "绘本故事《冬天的新朋友》.pdf", "Dong_tian_de_xin_peng_you_co_pinyin.pdf", None, None),
    ("ai-fa-piqi-xiao-konglong", "爱发脾气的小恐龙", None, "爱发脾气的小恐龙_có_pinyin_v2.pdf", None, None),
    ("ai-chi-lingshi-xiaozhu-2", "爱吃零食的小猪 – CHÚ HEO NHỎ THÍCH ĂN VẶT", "绘本故事《爱吃零食的小猪》.pdf", "爱吃零食的小猪_có_pinyin.pdf", None, "viesnap.vn_xiaohongshu_6b1b65a4000000000202fa26.mp4"),
    ("xuedi-jiaoyin", "雪地里的脚印 – NHỮNG DẤU CHÂN TRÊN TUYẾT", None, "雪地里的脚印_pinyin (1).pdf", None, None),
]


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        check=True, capture_output=True, text=True,
    ).stdout.strip()
    return round(float(out), 1)


def to_webp(png, dst, width, quality):
    im = Image.open(png).convert("RGB")
    if im.width != width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=quality, method=6)
    return im.width, im.height


def render_pdf(pdf, outdir):
    """Mỗi trang PDF → NN.webp; trả về [[w,h], ...]."""
    os.makedirs(outdir, exist_ok=True)
    pages = []
    with tempfile.TemporaryDirectory() as tmp:
        # Render dư (≈1.6×) rồi thu về 760px để chữ in sẵn trên tranh vẫn sắc.
        run(["pdftoppm", "-png", "-scale-to-x", str(PAGE_W * 2), "-scale-to-y", "-1", pdf, os.path.join(tmp, "p")])
        files = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
        for i, f in enumerate(files, 1):
            w, h = to_webp(os.path.join(tmp, f), os.path.join(outdir, f"{i:02d}.webp"), PAGE_W, 74)
            pages.append([w, h])
    return pages


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    manifest = {}
    if os.path.exists(MANIFEST):
        with open(MANIFEST) as fh:
            manifest = json.load(fh)

    for sid, folder, plain, py, audio, video in STORIES:
        if args and sid not in args:
            continue
        if sid in manifest and not force:
            continue
        src = os.path.join(SRC, folder)
        dst = os.path.join(OUT, sid)
        if os.path.exists(dst):
            shutil.rmtree(dst)
        os.makedirs(dst)
        entry = {}
        print("→", sid, flush=True)

        if plain:
            entry["plain"] = render_pdf(os.path.join(src, plain), os.path.join(dst, "plain"))
        if py:
            entry["py"] = render_pdf(os.path.join(src, py), os.path.join(dst, "py"))
        if audio:
            out = os.path.join(dst, "audio.mp3")
            run(["ffmpeg", "-y", "-i", os.path.join(src, audio), "-vn", "-ac", "1", "-ar", "24000",
                 "-c:a", "libmp3lame", "-b:a", "48k", out])
            entry["audio"] = probe_duration(out)
        if video:
            out = os.path.join(dst, "video.mp4")
            run(["ffmpeg", "-y", "-i", os.path.join(src, video),
                 "-vf", "scale='min(540,iw)':-2", "-c:v", "libx264", "-preset", "slow", "-crf", "28",
                 "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "64k", "-ac", "1",
                 "-movflags", "+faststart", out])
            entry["video"] = probe_duration(out)
            # Ảnh poster cho video (khung hình ở giây thứ 2).
            run(["ffmpeg", "-y", "-ss", "2", "-i", out, "-frames:v", "1", os.path.join(dst, "poster.png")])
            to_webp(os.path.join(dst, "poster.png"), os.path.join(dst, "poster.webp"), 540, 76)
            os.remove(os.path.join(dst, "poster.png"))

        # Bìa: trang 1 của bản thường → bản pinyin → poster video.
        first = (
            os.path.join(dst, "plain", "01.webp") if plain
            else os.path.join(dst, "py", "01.webp") if py
            else os.path.join(dst, "poster.webp")
        )
        cw, ch = to_webp(first, os.path.join(dst, "cover.webp"), COVER_W, 72)
        entry["cover"] = [cw, ch]

        manifest[sid] = entry
        with open(MANIFEST, "w") as fh:
            json.dump(manifest, fh, ensure_ascii=False, indent=1)

    # Giữ thứ tự khoá ổn định theo STORIES.
    order = [s[0] for s in STORIES]
    manifest = {k: manifest[k] for k in order if k in manifest}
    with open(MANIFEST, "w") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1)
    print("Xong:", len(manifest), "truyện")


if __name__ == "__main__":
    main()
