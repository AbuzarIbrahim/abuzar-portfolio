import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const size = { width: 64, height: 64 }
export const contentType = "image/png"

export default async function Icon() {
  const artwork = await readFile(join(process.cwd(), "public", "guts.jpeg"))

  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      src={`data:image/jpeg;base64,${artwork.toString("base64")}`}
      width={size.width}
      height={size.height}
      style={{ borderRadius: 12 }}
    />,
    size,
  )
}
