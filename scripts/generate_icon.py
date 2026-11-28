import math
import os
import struct
import zlib


def make_png(size: int) -> bytes:
    """Render a crisp anti-aliased minimalist dark Focus app icon as RGBA PNG bytes."""
    cx = (size - 1) / 2.0
    cy = (size - 1) / 2.0
    radius = size * 0.45
    corner_r = size * 0.22
    half_box = size * 0.46

    ring_r = size * 0.255
    ring_half_w = max(1.2, size * 0.026)
    dot_r = max(1.5, size * 0.052)

    rows = bytearray()
    for y in range(size):
        rows.append(0)  # PNG filter type 0 (None)
        dy = abs(y - cy)
        for x in range(size):
            dx = abs(x - cx)
            # Rounded square signed distance
            qx = max(dx - (half_box - corner_r), 0.0)
            qy = max(dy - (half_box - corner_r), 0.0)
            box_dist = math.hypot(qx, qy) - corner_r

            if box_dist > 1.0:
                rows.extend((0, 0, 0, 0))
                continue

            alpha = max(0.0, min(1.0, 1.0 - box_dist))

            # Subtle dark obsidian radial background (#050507 to #121216)
            dist_center = math.hypot(x - cx, y - cy)
            bg_glow = max(0.0, 1.0 - dist_center / (radius * 1.15))
            r_col = 8 + 14 * bg_glow
            g_col = 8 + 14 * bg_glow
            b_col = 10 + 17 * bg_glow

            # Thin subtle outer border on rounded square
            if -1.5 < box_dist <= 0.5:
                border_mix = max(0.0, 1.0 - abs(box_dist + 0.5))
                r_col += 28 * border_mix
                g_col += 28 * border_mix
                b_col += 32 * border_mix

            # Minimalist crisp off-white focus ring
            ring_dist = abs(dist_center - ring_r)
            if ring_dist < ring_half_w + 1.0:
                ring_cov = max(0.0, min(1.0, ring_half_w + 0.5 - ring_dist))
                r_col = r_col * (1 - ring_cov) + 244 * ring_cov
                g_col = g_col * (1 - ring_cov) + 244 * ring_cov
                b_col = b_col * (1 - ring_cov) + 245 * ring_cov

            # Subtle crimson focus dot at center (#ef4444)
            if dist_center < dot_r + 1.0:
                dot_cov = max(0.0, min(1.0, dot_r + 0.5 - dist_center))
                r_col = r_col * (1 - dot_cov) + 239 * dot_cov
                g_col = g_col * (1 - dot_cov) + 68 * dot_cov
                b_col = b_col * (1 - dot_cov) + 68 * dot_cov

            rows.extend((
                max(0, min(255, int(r_col))),
                max(0, min(255, int(g_col))),
                max(0, min(255, int(b_col))),
                max(0, min(255, int(alpha * 255))),
            ))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(rows), 9)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


def make_ico(sizes: list[int]) -> bytes:
    """Package multiple PNG images into a valid Windows .ico container."""
    images = [(s, make_png(s)) for s in sizes]
    header = struct.pack("<HHH", 0, 1, len(images))
    offset = 6 + 16 * len(images)
    entries = bytearray()
    payload = bytearray()

    for size, png_data in images:
        dim = 0 if size >= 256 else size
        entries.extend(struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(png_data), offset))
        payload.extend(png_data)
        offset += len(png_data)

    return header + bytes(entries) + bytes(payload)


def main():
    out_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "electron", "icons")
    os.makedirs(out_dir, exist_ok=True)

    png_512 = make_png(512)
    with open(os.path.join(out_dir, "icon.png"), "wb") as f:
        f.write(png_512)

    ico_data = make_ico([16, 24, 32, 48, 64, 128, 256])
    with open(os.path.join(out_dir, "icon.ico"), "wb") as f:
        f.write(ico_data)

    print("Generated electron/icons/icon.png and electron/icons/icon.ico")


if __name__ == "__main__":
    main()
