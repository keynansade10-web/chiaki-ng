# Israeli full-on psytrance generator

`python3 psy.py` renders `track.wav`, `track.mp3` (320 kbps) and `track.mid` (~30 s, numpy/scipy/numba + ffmpeg).
`python3 analyze.py` prints loudness, band balance per section, tempo, the K-B-B-B step profile, stereo/low-end mono checks
and writes `analysis.png`.

142 BPM · F# Phrygian · 240 bars (6:47) · intro 1-16 / groove 17-80 / break 81-112 / drop 113-176 / groove 3 177-208 / outro 209-240.
Everything is synthesised from scratch (no samples): tuned kick, K-B-B-B saw+sub bass through a fast-enveloped 24 dB TPT filter,
resonant acid line, Euclidean FM plucks, a two-bar Phrygian hook, ping-pong 1/8-dotted delay, zaps/lasers/gurgles/reverse swells, risers.
The MIDI file has one track per part (drums on channel 10). WAV is not committed (72 MB); regenerate it with `psy.py`.
