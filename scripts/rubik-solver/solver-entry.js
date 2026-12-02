// Gói sẵn bộ giải Khối Rubik (cubing.js) thành file tĩnh trong public/rubik-solver/.
// Vì sao: Turbopack bị treo khi đóng gói worker của "cubing/search" (build không
// bao giờ xong) → trang /rubik/giai nạp file này lúc chạy, không qua bundler.
// Tạo lại: bash scripts/rubik-solver/build.sh
import { cube3x3x3 } from "cubing/puzzles";
import { KPattern } from "cubing/kpuzzle";
import { experimentalSolve3x3x3IgnoringCenters } from "cubing/search";

/** patternData (EDGES/CORNERS/CENTERS) → lời giải dạng chuỗi "R U F' …". */
export async function solve(patternData) {
  const kpuzzle = await cube3x3x3.kpuzzle();
  const alg = await experimentalSolve3x3x3IgnoringCenters(new KPattern(kpuzzle, patternData));
  return alg.toString();
}
