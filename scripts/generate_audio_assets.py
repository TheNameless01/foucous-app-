import math
import os
import random
import struct
import wave

SAMPLE_RATE = 22050
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "audio")

random.seed(42)


def make_loop_seamless(samples, target_len, crossfade_len):
    """Crossfade the extra tail onto the head with an equal-power window for zero-click looping."""
    out = samples[:target_len]
    cf = min(crossfade_len, len(samples) - target_len, target_len // 2)
    if cf <= 0:
        return out
    for i in range(cf):
        t = i / cf
        fade_in = math.sin(t * math.pi * 0.5)
        fade_out = math.cos(t * math.pi * 0.5)
        out[i] = out[i] * fade_in + samples[target_len + i] * fade_out
    return out


def normalize(samples, target_peak=0.75):
    peak = max((abs(s) for s in samples), default=1.0)
    if peak < 1e-9:
        return samples
    scale = target_peak / peak
    return [max(-0.98, min(0.98, s * scale)) for s in samples]


def save_wav(rel_path, samples, sample_rate=SAMPLE_RATE):
    full_path = os.path.join(OUT_DIR, rel_path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with wave.open(full_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        for s in samples:
            val = max(-32767, min(32767, int(s * 32767.0)))
            frames.extend(struct.pack("<h", val))
        wf.writeframes(bytes(frames))
    size_kb = os.path.getsize(full_path) / 1024.0
    print(f"Generated {rel_path} ({size_kb:.1f} KB)")


def one_pole_lp(samples, cutoff_hz, sr=SAMPLE_RATE):
    rc = 1.0 / (2.0 * math.pi * cutoff_hz)
    dt = 1.0 / sr
    alpha = dt / (rc + dt)
    y = 0.0
    out = []
    for x in samples:
        y = y + alpha * (x - y)
        out.append(y)
    return out


def one_pole_hp(samples, cutoff_hz, sr=SAMPLE_RATE):
    rc = 1.0 / (2.0 * math.pi * cutoff_hz)
    dt = 1.0 / sr
    alpha = rc / (rc + dt)
    y = 0.0
    prev_x = 0.0
    out = []
    for x in samples:
        y = alpha * (y + x - prev_x)
        prev_x = x
        out.append(y)
    return out


def biquad_bp(samples, center_hz, q=1.5, sr=SAMPLE_RATE):
    w0 = 2.0 * math.pi * center_hz / sr
    alpha = math.sin(w0) / (2.0 * q)
    cos_w0 = math.cos(w0)
    b0 = alpha
    b1 = 0.0
    b2 = -alpha
    a0 = 1.0 + alpha
    a1 = -2.0 * cos_w0
    a2 = 1.0 - alpha

    b0 /= a0
    b1 /= a0
    b2 /= a0
    a1 /= a0
    a2 /= a0

    x1 = x2 = y1 = y2 = 0.0
    out = []
    for x0 in samples:
        y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1 = x1, x0
        y2, y1 = y1, y0
        out.append(y0)
    return out


def gen_white(n):
    return [random.uniform(-1.0, 1.0) for _ in range(n)]


def gen_pink(n):
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0
    out = []
    for _ in range(n):
        w = random.uniform(-1.0, 1.0)
        b0 = 0.99886 * b0 + w * 0.0555179
        b1 = 0.99332 * b1 + w * 0.0750759
        b2 = 0.96900 * b2 + w * 0.1538520
        b3 = 0.86650 * b3 + w * 0.3104856
        b4 = 0.55000 * b4 + w * 0.5329522
        b5 = -0.7616 * b5 - w * 0.0168980
        pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362
        b6 = w * 0.115926
        out.append(pink * 0.14)
    return out


def gen_brown(n):
    val = 0.0
    out = []
    for _ in range(n):
        w = random.uniform(-1.0, 1.0)
        val = (val + 0.035 * w) * 0.996
        out.append(val)
    return one_pole_hp(out, 28.0)


def add_droplets(buf, count, freq_range, amp_range, decay_range):
    n = len(buf)
    for _ in range(count):
        pos = random.randint(0, n - 1)
        freq = random.uniform(*freq_range)
        amp = random.uniform(*amp_range)
        decay = random.uniform(*decay_range)
        dur = int(min(SAMPLE_RATE * 0.09, n - pos))
        for i in range(dur):
            t = i / SAMPLE_RATE
            env = math.exp(-t * decay)
            # Slight pitch drop gives a natural water-drop feel
            f_inst = freq * (1.0 + 0.18 * math.exp(-t * 90.0))
            buf[pos + i] += amp * env * math.sin(2.0 * math.pi * f_inst * t)


def gen_rain_track(duration_s, lp_hz, hp_hz, droplet_count, droplet_amp, rumble_mix):
    cf = int(SAMPLE_RATE * 1.2)
    target = int(SAMPLE_RATE * duration_s)
    n = target + cf
    pink = gen_pink(n)
    bed = one_pole_lp(one_pole_hp(pink, hp_hz), lp_hz)
    if rumble_mix > 0:
        rumble = one_pole_lp(gen_brown(n), 180.0)
        bed = [b + rumble_mix * r for b, r in zip(bed, rumble)]
    add_droplets(bed, droplet_count, (900.0, 3400.0), droplet_amp, (45.0, 110.0))
    return normalize(make_loop_seamless(bed, target, cf), 0.72)


def gen_fireplace_track(duration_s, crackle_count, flame_lp_hz, crackle_amp):
    cf = int(SAMPLE_RATE * 1.0)
    target = int(SAMPLE_RATE * duration_s)
    n = target + cf
    brown = one_pole_lp(gen_brown(n), flame_lp_hz)
    # Slow gentle flame breathing
    for i in range(n):
        mod = 0.78 + 0.22 * math.sin(2.0 * math.pi * 0.35 * (i / SAMPLE_RATE))
        brown[i] *= mod

    # Warm mid-low flutter
    flutter = biquad_bp(gen_pink(n), 320.0, q=0.9)
    mix = [b * 1.2 + f * 0.25 for b, f in zip(brown, flutter)]

    # Crisp wood crackles & ember pops
    for _ in range(crackle_count):
        pos = random.randint(0, n - int(SAMPLE_RATE * 0.1))
        pop_len = random.randint(int(0.008 * SAMPLE_RATE), int(0.038 * SAMPLE_RATE))
        amp = random.uniform(crackle_amp * 0.4, crackle_amp)
        tone_f = random.uniform(1400.0, 4600.0)
        decay = random.uniform(80.0, 240.0)
        for j in range(pop_len):
            t = j / SAMPLE_RATE
            env = math.exp(-t * decay)
            snap = (random.uniform(-0.7, 0.7) + 0.6 * math.sin(2.0 * math.pi * tone_f * t))
            mix[pos + j] += amp * env * snap

    return normalize(make_loop_seamless(mix, target, cf), 0.75)


def gen_wind_track(duration_s, base_freq, sweep_depth, gust_hz, hiss_mix):
    cf = int(SAMPLE_RATE * 1.5)
    target = int(SAMPLE_RATE * duration_s)
    n = target + cf
    pink = gen_pink(n)

    # Time-varying resonant filter for howling breeze
    y1 = y2 = x1 = x2 = 0.0
    out = []
    for i, x0 in enumerate(pink):
        t = i / SAMPLE_RATE
        lfo = 0.5 + 0.5 * math.sin(2.0 * math.pi * gust_hz * t)
        lfo2 = 0.5 + 0.5 * math.sin(2.0 * math.pi * (gust_hz * 2.0) * t + 1.1)
        center = base_freq + sweep_depth * (0.65 * lfo + 0.35 * lfo2)
        w0 = 2.0 * math.pi * center / SAMPLE_RATE
        q = 2.4
        alpha = math.sin(w0) / (2.0 * q)
        cos_w0 = math.cos(w0)
        a0 = 1.0 + alpha
        b0 = alpha / a0
        b2 = -alpha / a0
        a1 = (-2.0 * cos_w0) / a0
        a2 = (1.0 - alpha) / a0
        y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1 = x1, x0
        y2, y1 = y1, y0
        amp_mod = 0.55 + 0.45 * lfo
        out.append(y0 * amp_mod)

    air = one_pole_lp(one_pole_hp(gen_pink(n), 350.0), 2200.0)
    combined = [w * 1.4 + a * hiss_mix for w, a in zip(out, air)]
    return normalize(make_loop_seamless(combined, target, cf), 0.72)


def add_felt_piano_note(buf, start_s, freq, dur_s, amp, sr=SAMPLE_RATE):
    n = len(buf)
    start_idx = int(start_s * sr)
    total_samples = int(dur_s * sr)
    partials = [
        (1.0, 1.0, 0.9),
        (2.0, 0.36, 1.4),
        (3.0, 0.12, 2.1),
        (4.0, 0.04, 2.8),
    ]
    for i in range(total_samples):
        t = i / sr
        # Soft felt attack (22ms) + warm decay
        attack = min(1.0, t / 0.022)
        sample = 0.0
        for ratio, gain, decay_mult in partials:
            env = math.exp(-t * decay_mult * (1.4 / max(1.0, dur_s * 0.4)))
            sample += gain * env * math.sin(2.0 * math.pi * freq * ratio * t)
        idx = (start_idx + i) % n  # Circular wrap makes reverb tail loop seamlessly!
        buf[idx] += amp * attack * sample


def gen_soft_piano_track():
    duration_s = 16.0
    n = int(SAMPLE_RATE * duration_s)
    buf = [0.0] * n
    # Dmaj7 -> Bm7 -> Gmaj7 -> A6 (warm calm progression, 4s per bar)
    chords = [
        (0.0, [146.83, 220.00, 277.18, 369.99], [440.00, 554.37]),  # Dmaj7
        (4.0, [123.47, 185.00, 246.94, 329.63], [369.99, 440.00]),  # Bm7
        (8.0, [98.00, 146.83, 246.94, 369.99], [493.88, 554.37]),   # Gmaj7
        (12.0, [110.00, 164.81, 277.18, 369.99], [440.00, 329.63]), # A6
    ]
    for bar_start, notes, melody in chords:
        for idx, freq in enumerate(notes):
            add_felt_piano_note(buf, bar_start + idx * 0.12, freq, 4.8, 0.17)
        add_felt_piano_note(buf, bar_start + 1.5, melody[0], 3.4, 0.13)
        add_felt_piano_note(buf, bar_start + 2.75, melody[1], 3.2, 0.11)

    buf = one_pole_lp(buf, 2600.0)
    return normalize(buf, 0.68)


def gen_minimal_piano_track():
    duration_s = 16.0
    n = int(SAMPLE_RATE * duration_s)
    buf = [0.0] * n
    # Spacious Satie-like minimal notes
    events = [
        (0.0, 261.63, 5.2, 0.20),   # C4
        (0.4, 392.00, 4.8, 0.15),   # G4
        (2.2, 659.25, 4.0, 0.12),   # E5
        (4.2, 246.94, 5.0, 0.19),   # B3
        (4.6, 392.00, 4.6, 0.14),   # G4
        (6.8, 587.33, 3.8, 0.11),   # D5
        (8.4, 220.00, 5.2, 0.20),   # A3
        (8.8, 329.63, 4.8, 0.15),   # E4
        (11.0, 523.25, 4.2, 0.12),  # C5
        (12.6, 196.00, 5.2, 0.18),  # G3
        (13.1, 293.66, 4.6, 0.14),  # D4
        (14.5, 493.88, 3.8, 0.10),  # B4
    ]
    for start_s, freq, dur_s, amp in events:
        add_felt_piano_note(buf, start_s, freq, dur_s, amp)
    buf = one_pole_lp(buf, 2200.0)
    return normalize(buf, 0.66)


def add_bird_chirp(buf, start_s, base_freq, notes=3):
    n = len(buf)
    pos = int(start_s * SAMPLE_RATE)
    for k in range(notes):
        note_start = pos + int(k * 0.16 * SAMPLE_RATE)
        dur = int(0.11 * SAMPLE_RATE)
        f0 = base_freq * random.uniform(0.92, 1.12)
        f1 = f0 * random.uniform(1.18, 1.45)
        phase = 0.0
        for i in range(dur):
            t = i / dur
            env = math.sin(math.pi * t) ** 1.4
            freq = f0 + (f1 - f0) * math.sin(math.pi * 0.65 * t)
            phase += 2.0 * math.pi * freq / SAMPLE_RATE
            idx = (note_start + i) % n
            buf[idx] += 0.14 * env * math.sin(phase)


def gen_forest_track():
    cf = int(SAMPLE_RATE * 1.5)
    target = int(SAMPLE_RATE * 10.0)
    n = target + cf
    leaves = biquad_bp(gen_pink(n), 1350.0, q=0.8)
    air = one_pole_lp(gen_brown(n), 280.0)
    buf = []
    for i in range(n):
        t = i / SAMPLE_RATE
        sway = 0.65 + 0.35 * math.sin(2.0 * math.pi * 0.2 * t)
        buf.append(leaves[i] * sway * 0.9 + air[i] * 0.6)
    add_bird_chirp(buf, 2.2, 2600.0, 2)
    add_bird_chirp(buf, 6.8, 3100.0, 2)
    return normalize(make_loop_seamless(buf, target, cf), 0.70)


def gen_birds_track():
    cf = int(SAMPLE_RATE * 1.2)
    target = int(SAMPLE_RATE * 12.0)
    n = target + cf
    breeze = one_pole_lp(one_pole_hp(gen_pink(n), 260.0), 1800.0)
    buf = [b * 0.28 for b in breeze]
    chirps = [
        (0.6, 2850.0, 3),
        (1.9, 3400.0, 2),
        (3.4, 2400.0, 4),
        (5.1, 3700.0, 2),
        (6.4, 2950.0, 3),
        (8.0, 3250.0, 3),
        (9.7, 2650.0, 2),
        (10.9, 3550.0, 3),
    ]
    for s, f, count in chirps:
        add_bird_chirp(buf, s, f, count)
    return normalize(make_loop_seamless(buf, target, cf), 0.70)


def gen_ocean_track():
    duration_s = 12.0
    cf = int(SAMPLE_RATE * 1.5)
    target = int(SAMPLE_RATE * duration_s)
    n = target + cf
    pink = gen_pink(n)
    # Two wave crests in 12s -> 0.16667 Hz so phase matches cleanly at loop
    wave_freq = 2.0 / duration_s
    y = 0.0
    out = []
    for i, x in enumerate(pink):
        t = i / SAMPLE_RATE
        swell = 0.5 - 0.5 * math.cos(2.0 * math.pi * wave_freq * t)
        cutoff = 240.0 + 2100.0 * (swell ** 1.6)
        rc = 1.0 / (2.0 * math.pi * cutoff)
        alpha = (1.0 / SAMPLE_RATE) / (rc + (1.0 / SAMPLE_RATE))
        y = y + alpha * (x - y)
        amp = 0.25 + 0.85 * (swell ** 1.2)
        out.append(y * amp)
    return normalize(make_loop_seamless(out, target, cf), 0.74)


def gen_noise_track(kind):
    cf = int(SAMPLE_RATE * 1.0)
    target = int(SAMPLE_RATE * 10.0)
    n = target + cf
    if kind == "white":
        raw = one_pole_lp(gen_white(n), 7500.0)
    elif kind == "pink":
        raw = one_pole_lp(gen_pink(n), 6000.0)
    else:  # brown
        raw = one_pole_lp(gen_brown(n), 750.0)
    return normalize(make_loop_seamless(raw, target, cf), 0.65)


def add_thunder_clap(buf, start_s, intensity=1.0):
    n = len(buf)
    pos = int(start_s * SAMPLE_RATE)
    dur = int(4.8 * SAMPLE_RATE)
    raw = one_pole_lp(gen_brown(dur), 175.0)
    # Add sub-rumble modulation
    for i in range(dur):
        t = i / SAMPLE_RATE
        attack = min(1.0, t / 0.18)
        env = attack * math.exp(-t * 0.72)
        flutter = 0.7 + 0.3 * math.sin(2.0 * math.pi * 4.2 * t) * math.exp(-t * 0.5)
        idx = (pos + i) % n
        buf[idx] += intensity * 1.45 * env * flutter * raw[i]


def gen_storm_track(with_rain=False):
    duration_s = 14.0
    cf = int(SAMPLE_RATE * 1.4)
    target = int(SAMPLE_RATE * duration_s)
    n = target + cf
    if with_rain:
        bed = one_pole_lp(one_pole_hp(gen_pink(n), 220.0), 3400.0)
        add_droplets(bed, 140, (900.0, 3200.0), (0.04, 0.14), (45.0, 95.0))
        buf = [b * 0.62 for b in bed]
    else:
        wind = one_pole_lp(gen_brown(n), 320.0)
        rain_distant = one_pole_lp(one_pole_hp(gen_pink(n), 300.0), 1600.0)
        buf = [w * 0.6 + r * 0.25 for w, r in zip(wind, rain_distant)]

    buf = make_loop_seamless(buf, target, cf)
    add_thunder_clap(buf, 1.5, 1.0)
    add_thunder_clap(buf, 8.2, 0.78)
    return normalize(buf, 0.76)


def gen_cafe_track():
    cf = int(SAMPLE_RATE * 1.2)
    target = int(SAMPLE_RATE * 12.0)
    n = target + cf
    pink = gen_pink(n)
    # Warm muffled vocal-range murmur bands
    m1 = biquad_bp(pink, 340.0, q=1.4)
    m2 = biquad_bp(gen_pink(n), 680.0, q=1.6)
    m3 = biquad_bp(gen_pink(n), 1150.0, q=1.8)
    room = one_pole_lp(gen_brown(n), 240.0)

    buf = []
    for i in range(n):
        t = i / SAMPLE_RATE
        cadence1 = 0.55 + 0.45 * math.sin(2.0 * math.pi * 1.8 * t) * math.sin(2.0 * math.pi * 0.33 * t)
        cadence2 = 0.55 + 0.45 * math.cos(2.0 * math.pi * 2.3 * t)
        buf.append(m1[i] * cadence1 * 0.9 + m2[i] * cadence2 * 0.7 + m3[i] * 0.4 + room[i] * 0.55)

    # Occasional soft ceramic cup clinks
    for clink_s in [2.4, 5.9, 9.8]:
        pos = int(clink_s * SAMPLE_RATE)
        dur = int(0.18 * SAMPLE_RATE)
        f1 = random.uniform(2200.0, 2900.0)
        f2 = f1 * 1.52
        for i in range(dur):
            if pos + i >= n:
                break
            t = i / SAMPLE_RATE
            env = math.exp(-t * 28.0)
            buf[pos + i] += 0.14 * env * (
                math.sin(2.0 * math.pi * f1 * t) + 0.5 * math.sin(2.0 * math.pi * f2 * t)
            )

    return normalize(make_loop_seamless(buf, target, cf), 0.70)


def main():
    tracks = [
        ("rain/gentle-rain.wav", gen_rain_track(10.0, 2400.0, 280.0, 95, (0.04, 0.14), 0.15)),
        ("rain/steady-rainfall.wav", gen_rain_track(10.0, 3800.0, 220.0, 150, (0.04, 0.15), 0.30)),
        ("rain/heavy-rain.wav", gen_rain_track(10.0, 5600.0, 140.0, 220, (0.05, 0.18), 0.55)),
        ("fireplace/crackling-fireplace.wav", gen_fireplace_track(10.0, 85, 290.0, 0.52)),
        ("fireplace/burning-wood.wav", gen_fireplace_track(10.0, 28, 360.0, 0.30)),
        ("wind/gentle-breeze.wav", gen_wind_track(10.0, 240.0, 220.0, 0.2, 0.18)),
        ("wind/strong-wind.wav", gen_wind_track(10.0, 180.0, 520.0, 0.3, 0.34)),
        ("piano/soft-relaxing-piano.wav", gen_soft_piano_track()),
        ("piano/minimal-ambient-piano.wav", gen_minimal_piano_track()),
        ("nature/forest-ambience.wav", gen_forest_track()),
        ("nature/birds-singing.wav", gen_birds_track()),
        ("nature/ocean-waves.wav", gen_ocean_track()),
        ("noise/white-noise.wav", gen_noise_track("white")),
        ("noise/brown-noise.wav", gen_noise_track("brown")),
        ("noise/pink-noise.wav", gen_noise_track("pink")),
        ("storm/thunderstorm.wav", gen_storm_track(with_rain=False)),
        ("storm/rain-and-thunder.wav", gen_storm_track(with_rain=True)),
        ("cafe/quiet-cafe.wav", gen_cafe_track()),
    ]
    for rel_path, samples in tracks:
        save_wav(rel_path, samples)
    print(f"Successfully generated all {len(tracks)} audio files.")


if __name__ == "__main__":
    main()
