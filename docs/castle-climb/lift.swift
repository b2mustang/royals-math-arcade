// Lifts the foreground subject(s) out of a picture with Apple's Vision framework (the same as "Remove background").
// Usage: swift lift.swift INPUT OUT_PREFIX  -> writes OUT_PREFIX-all.png and OUT_PREFIX-N.png per instance
import Foundation
import Vision
import CoreImage

let args = CommandLine.arguments
let input = URL(fileURLWithPath: args[1]), prefix = args[2]
let handler = VNImageRequestHandler(url: input)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let result = request.results?.first else { print("no subject"); exit(1) }
let ctx = CIContext()
let space = CGColorSpace(name: CGColorSpace.sRGB)!
func save(_ set: IndexSet, _ name: String) throws {
  let buffer = try result.generateMaskedImage(ofInstances: set, from: handler, croppedToInstancesExtent: false)
  try ctx.writePNGRepresentation(of: CIImage(cvPixelBuffer: buffer), to: URL(fileURLWithPath: prefix + "-" + name + ".png"), format: .RGBA8, colorSpace: space)
}
print("instances:", result.allInstances.map { $0 })
try save(result.allInstances, "all")
for i in result.allInstances { try save(IndexSet(integer: i), String(i)) }
