import math,random,sys
random.seed(11)
W,H=2600,420; cx,cy=2290,205
LAPIS,NIGHT,GOLD,AMBER,RED,BONE=['#14100e', '#080706', 'url(#gold)', '#a8481c', '#f2441a', '#f4ead6']
o=[]
def star4(x,y,r,c,op=1): 
    k=.16*r
    return f'<path d="M{x:.1f},{y-r:.1f}L{x+k:.1f},{y-k:.1f}L{x+r:.1f},{y:.1f}L{x+k:.1f},{y+k:.1f}L{x:.1f},{y+r:.1f}L{x-k:.1f},{y+k:.1f}L{x-r:.1f},{y:.1f}L{x-k:.1f},{y-k:.1f}Z" fill="{c}" opacity="{op:.2f}"/>'
def burst(n,ri,ro,jit,c):
    p=[]
    for i in range(n*2):
        a=math.pi*i/n-math.pi/2; r=ri if i%2 else ro*random.uniform(1-jit,1)
        p.append(f'{cx+r*math.cos(a):.1f},{cy+r*math.sin(a):.1f}')
    return f'<polygon points="{" ".join(p)}" fill="{c}"/>'
o.append(f'<rect width="{W}" height="{H}" fill="{LAPIS}"/>')
for _ in range(330):
    x,y=random.uniform(0,W),random.uniform(0,H)
    o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{random.uniform(.6,1.7):.1f}" fill="{random.choice([GOLD,BONE,BONE])}" opacity="{random.uniform(.25,.7):.2f}"/>')
for _ in range(15):
    o.append(star4(random.uniform(0,W),random.uniform(20,H-20),random.uniform(5,10),random.choice([GOLD,BONE]),.75))
# dust drifting off the eye
for _ in range(620):
    t=random.random()**1.5; x=cx-90-t*760; y=cy+25+t*120+random.gauss(0,14+75*t)
    if 0<y<H: o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{random.uniform(.9,3.1)*(1-.5*t):.1f}" fill="{random.choice([GOLD,GOLD,AMBER,BONE,RED])}" opacity="{(1-t)*.95+.05:.2f}"/>')
g=[burst(17,132,200,.2,RED),burst(17,116,178,.2,NIGHT)]
for i in range(44):
    a=2*math.pi*i/44; r0=random.uniform(100,108); r1=random.uniform(134,166); w=.034
    g.append(f'<path d="M{cx+r0*math.cos(a-w):.1f},{cy+r0*math.sin(a-w):.1f}L{cx+r1*math.cos(a):.1f},{cy+r1*math.sin(a):.1f}L{cx+r0*math.cos(a+w):.1f},{cy+r0*math.sin(a+w):.1f}Z" fill="{GOLD if i%4 else BONE}"/>')
g.append(f'<g transform="translate({cx},{cy}) scale(.86)" fill="none" stroke="{GOLD}" stroke-linecap="round" stroke-linejoin="round">'
 f'<path d="M-92,6C-50,-44 42,-50 98,-2C52,36 -42,42 -92,6Z" fill="{BONE}" stroke-width="8"/>'
 f'<circle cx="2" cy="-4" r="29" fill="{RED}" stroke="{NIGHT}" stroke-width="5"/><circle cx="2" cy="-4" r="13" fill="{NIGHT}" stroke="none"/>'
 f'<path d="M-96,-34C-52,-80 46,-84 100,-40" stroke-width="10"/>'
 f'<path d="M-14,38C-14,58 -20,74 -30,90" stroke-width="8"/>'
 f'<path d="M18,37C30,66 58,82 78,70C92,60 82,42 69,51" stroke-width="7"/></g>')
g.append(star4(cx+11,cy-13,13,BONE))
o.append('<g filter="url(#rough)">'+''.join(g)+'</g>')
o.append(f'<rect width="{W}" height="{H}" filter="url(#grain)" opacity=".2"/>')
print(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" preserveAspectRatio="xMaxYMid slice"><defs><filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 .1  0 0 0 1.6 -.6"/></filter></defs>{"".join(o)}</svg>')
