# A puppet's voice made higher, lower, quicker or slower than the voice it was said with (speech/puppets/cast.json). Only numpy and soxr.
import numpy as np, soxr


# The same sound lasting `by` times as long at the same height: overlapping slices of it laid out again, each moved a little (up to 10 ms)
# to where it goes on best from the one before (WSOLA).
def stretch(x, rate, by):
    n, hop, reach = int(rate * .04), int(rate * .02), int(rate * .01)
    size = int(len(x) * by)
    pad = np.concatenate([np.zeros(reach, 'float32'), x, np.zeros(2 * n + 2 * reach, 'float32')])
    out, win = np.zeros(size + 2 * n, 'float32'), np.hanning(n + 1)[:n].astype('float32')
    after = pad[reach:reach + n]  # what would come next if nothing were moved
    for to in range(0, size, hop):
        at = min(int(to / by), len(x))
        near = np.lib.stride_tricks.sliding_window_view(pad[at:at + n + 2 * reach], n)
        best = at + int(np.argmax(near @ after / np.sqrt((near ** 2).sum(1) + 1e-6)))
        out[to:to + n] += pad[best:best + n] * win
        after = pad[best + hop:best + hop + n]
        after = np.pad(after, (0, n - len(after)))
    out[:hop] += x[:hop] * win[hop:2 * hop]  # the first half slice has none before it
    return out[:size]


# pitch: semitones up (a small creature) or down (a big one), the whole voice with it. speed: 1.1 is a tenth quicker.
def shape(x, rate, pitch=0, speed=1):
    r = 2 ** (pitch / 12)
    if pitch:
        x = soxr.resample(x, rate * r, rate).astype('float32')
    return x if abs(r / speed - 1) < .005 else stretch(x, rate, r / speed)
