import Foundation
import AppKit

let args = CommandLine.arguments
guard args.count >= 4 else {
    print("Usage: swift test_render.swift <input.svg> <output.png> <size>")
    exit(1)
}

let inputPath = args[1]
let outputPath = args[2]
let size = Double(args[3])!

guard let image = NSImage(contentsOfFile: inputPath) else {
    print("Failed to load SVG: \(inputPath)")
    exit(1)
}

let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil,
    pixelsWide: Int(size),
    pixelsHigh: Int(size),
    bitsPerSample: 8,
    samplesPerPixel: 4,
    hasAlpha: true,
    isPlanar: false,
    colorSpaceName: .deviceRGB,
    bytesPerRow: 0,
    bitsPerPixel: 0
)!

NSGraphicsContext.saveGraphicsState()
let context = NSGraphicsContext(bitmapImageRep: rep)
NSGraphicsContext.current = context

let rect = NSRect(x: 0, y: 0, width: size, height: size)
image.draw(in: rect, from: .zero, operation: .copy, fraction: 1.0)

NSGraphicsContext.restoreGraphicsState()

if let pngData = rep.representation(using: .png, properties: [:]) {
    try? pngData.write(to: URL(fileURLWithPath: outputPath))
    print("Saved \(outputPath) (\(Int(size))x\(Int(size)))")
} else {
    print("Failed to encode PNG")
    exit(1)
}
