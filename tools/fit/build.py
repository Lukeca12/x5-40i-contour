"""Build the ten X5 faces on a desktop. Pass the font directory and optional preview PNG directory."""
import base64, io, json, sys, zlib
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HUD = HERE.parents[1] / 'apps/x5sim/hud'
WHITE = [244, 248, 255, 255]


def save(path, obj, indent=None):
    path.write_text(json.dumps(obj, indent=indent, ensure_ascii=False) + '\n')


def packed(im):
    return dict(w=im.width, h=im.height, z=base64.b64encode(zlib.compress(im.convert('RGBA').tobytes(), 8)).decode())


def decode(data):
    return Image.open(io.BytesIO(base64.b64decode(data)))


def build(face):
    name = face['name']
    key = name.lower()
    accent = face['accent']
    art = 'x5_' + key + '_fit'
    im = decode(face['art'])
    assert im.crop((870, 480, 1050, 612)).getchannel('A').getextrema() == (0, 0)
    save(HUD / 'art' / (art + '.json'), packed(im))
    for font, atlas in face['fonts'].items():
        atlas['alpha'] = base64.b64encode(decode(atlas.pop('png')).getchannel('A').tobytes()).decode()
        save(HUD / 'fonts' / (font + '.json'), atlas)
    if len(sys.argv) > 2:
        preview = Image.open(Path(sys.argv[2]) / (name + '.png'))
        save(HUD / 'previews' / (key + '.json'), {
            size: packed(preview.resize(dims, Image.Resampling.LANCZOS))
            for size, dims in [('big', (888, 333)), ('small', (280, 105))]})

    widgets = [
        dict(id='frame', type='fill', z=0, x=0, y=0, w=1920, h=660, color=[8,16,25,255],
             hole=[348,72,1224,540], holeWhen='mapUp', holeInset=0, holeRadius=0),
        dict(id=art, type='icon', icon=art, own=True, conn=0, x=0, y=0, w=1920, h=660, z=2)]
    for i, w in enumerate(face['widgets']):
        widgets.append(dict(w, id=w['type'] + str(i)))
    widgets.append(dict(id='turn', type='nav', compact=True, x=786, y=212 if key=='apex' else 122,
                        w=348,h=62,own=True,z=5,conn=3 if key=='contour' else 1))

    def label(id, text, x, y, width, font='v_label', color=WHITE, **kw):
        h = json.loads((HUD / 'fonts' / (font+'.json')).read_text())['cellHeight']
        widgets.append(dict(id=id, type='text', text=text, x=x-width//2, y=y-h//2,w=width,h=h,
                            font=font, align='center', color=color, z=4, conn=1 if x<960 else 2, **kw))

    label('modeCenter','{{mode}}',960,334,560,'b_val',accent,showWhen='!mapUp')
    label('media','{{mediaTitle}}',960,401,580,'v_artist',ellipsis=True,showWhen='!mapUp')
    slot = dict(slot='1',fit=['head','v_label','m_label'])
    if key=='quartz':
        label('custom','{{slot:1}}{{slotUnit:1}}',1580,213,156,'b_val',**slot)
        label('caption','{{slotHeadS:1}}',1580,256,132,'m_label',accent,slot='1')
    else:
        x,y,width = {'summit':(281,531,296),'atlas':(345,460,250),'vector':(390,634,300)}.get(key,(886,635,304))
        label('custom','{{slotHeadS:1}}  {{slot:1}}{{slotUnit:1}}',x,y,width,'v_artist',**slot)
        if y==635:
            widgets.append(dict(id='slotMeter',type='meter',signal='fuel',slot='1',min=0,max=1,x=1042,y=631,
                                w=120,h=9,segments=12,gap=3,trackColor=[50,65,84,255],colors=[accent]*3,
                                vertical=False,z=3,conn=2))
    # Preserve the native gear and belt apertures from Virtual.
    strip = json.loads((HUD / 'layouts/virtual.json').read_text())['widgets']
    for w in strip:
        if w.get('stripRow'):
            w['x'] = dict(strip_time=350,strip_ampm=484,strip_out=1550,strip_out_u=1631).get(w['id'],w['x'])
            widgets.append(w)
    label('drive','{{mode}}',1200,689,316,'fit_caption',fit=['m_label'],stripRow='l')
    label('distance','{{slotHeadS:2}}  {{slot:2}} {{slotUnit:2}}',192,689,310,'v_artist',
          slot='2',fit=['head','v_label','m_label'],stripRow='l')
    label('distanceAlt','{{slotHeadS:2}}  {{slot:2}} {{slotUnit:2}}',1540,634,334,'v_artist',
          slot='2',fit=['head','v_label','m_label'],toggle='keepStrip')
    for w in widgets:
        w.setdefault('class','content')
    where = {'quartz':'Upper right','summit':'Lower left','atlas':'Left card','vector':'Lower left'}.get(key,'Lower centre')
    save(HUD / 'layouts' / (key+'.json'), dict(schemaVersion=2,name=name,theme='minimal',mapLive=True,packWaste=1.55,
        slots=[dict(id='1',where=where,default='fuel'),dict(id='2',where='Bottom row',default='range')],widgets=widgets),2)
    print(name,flush=True)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page()
    page.set_content('<canvas width="3840" height="1440"></canvas>')
    for name in ['manrope','cormorantgaramond','barlowcondensed','exo2','orbitron']:
        raw = (Path(sys.argv[1]) / (name+'.ttf')).read_bytes()
        page.evaluate("""async ([name,data])=>{
            const f=new FontFace(name,'url(data:font/ttf;base64,'+data+')',{weight:'100 900'});
            await f.load(); document.fonts.add(f)
        }""",[name,base64.b64encode(raw).decode()])
    page.add_script_tag(path=str(HERE/'art.js'))
    for i in range(10):
        build(page.evaluate('i=>render(i)',i))
    browser.close()
