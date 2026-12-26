# What the voices' workers (speech/catalan/voice.py, speech/lively/voice.py) share.
import numpy as np


def longest_gap(x, sr):
    n = sr // 100
    loud = np.array([np.abs(x[i:i + n]).max() > .015 for i in range(0, len(x) - n, n)])
    best = run = 0
    for v in loud:
        run = 0 if v else run + 1
        best = max(best, run)
    return best / 100


def trim(x, sr):
    # The silence around, cut. On a very short word the voice often leaves a faint breath, a long silence and then the word: a
    # first or last sound that is short, faint and far from the rest goes too.
    loud = np.where(np.abs(x) > .01)[0]
    if not len(loud):
        raise ValueError('silence')
    holes = np.where(np.diff(loud) > .2 * sr)[0]
    faint = lambda a, b: b - a < .16 * sr and np.abs(x[a:b + 1]).max() < .2 * np.abs(x).max()
    first, last = loud[0], loud[-1]
    if len(holes) and faint(first, loud[holes[0]]):
        first = loud[holes[0] + 1]
    if len(holes) and faint(loud[holes[-1] + 1], last):
        last = loud[holes[-1]]
    return x[max(0, first - 360):last + 1500]
