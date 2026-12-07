"""Create an original, quiet placeholder loop for the anniversary jukebox."""
import math
import struct
import wave
from pathlib import Path

rate=22050
chords=[(60,64,67),(57,60,64),(53,57,60),(55,59,62)]
notes=[]
for bar,chord in enumerate(chords):
    for beat in range(8):
        notes.append((bar*4+beat*.5,440*2**((chord[beat%3]+12-69)/12)))
samples=bytearray()
for i in range(rate*16):
    t=i/rate
    value=0
    for start,frequency in notes:
        age=(t-start)%16
        if age>2.8:
            continue
        envelope=min(1,age/.025)*math.exp(-age*2)
        value+=envelope*(math.sin(math.tau*frequency*age)+.18*math.sin(math.tau*frequency*2*age))*.12
    samples.extend(struct.pack('<h',round(max(-1,min(1,value))*32767)))
with wave.open(str(Path(__file__).resolve().parents[1]/'site/assets/placeholder-music.wav'),'wb') as output:
    output.setparams((1,2,rate,0,'NONE','not compressed'))
    output.writeframes(samples)
