// OCR chữ Hán trên ảnh trang (Apple Vision) — dùng bởi scripts/zh-stories-cues.py.
// Biên dịch: swiftc -O scripts/ocr-hanzi.swift -o <bin>
import Foundation
import Vision
import AppKit
// In: list of image paths. Out: one line per image: <count of Han chars>\t<text>
for path in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile: path),
        let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print("0\t"); continue }
  let req = VNRecognizeTextRequest()
  req.recognitionLevel = .accurate
  req.recognitionLanguages = ["zh-Hans"]
  req.usesLanguageCorrection = false
  try? VNImageRequestHandler(cgImage: cg).perform([req])
  let text = (req.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined()
  let han = text.unicodeScalars.filter { $0.value >= 0x4E00 && $0.value <= 0x9FFF }
  print("\(han.count)\t\(String(String.UnicodeScalarView(han)))")
}
