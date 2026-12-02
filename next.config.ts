import type { NextConfig } from "next";

// Khối Rubik: trang từng chặng /rubik/0…8 cũ đã gộp vào trang học dài /rubik
// (mỗi chặng một mục #slug) → chuyển hướng để link cũ không gãy.
const RUBIK_OLD_STEPS = [
  "lam-quen", "bong-hoa", "dau-cong-trang", "tang-1", "tang-2",
  "dau-cong-vang", "canh-vang", "goc-ve-nha", "xoay-goc-vang",
];

const nextConfig: NextConfig = {
  async redirects() {
    return RUBIK_OLD_STEPS.map((slug, i) => ({
      source: `/rubik/${i}`,
      destination: `/rubik#${slug}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
