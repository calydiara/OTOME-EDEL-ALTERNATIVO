"""
Generador del episodio final multijugador (tres capítulos) para el motor.

Lee los guiones privados de _privado/epfinal/*.md (no se suben al repo) y
escribe en src/data/scenes/ una escena por capítulo y protagonista:

  epf_c1_sol · epf_c1_ayla · epf_c2_sol · epf_c2_ayla
  epf_c3_sol · epf_c3_ayla        (entrada: carga el estado y elige el final)
  epf_c3b_* · epf_c3n_* · epf_c3m_*   (final bueno, neutro y malo)

Uso: python3 -I scripts/epfinal/build.py
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parse import Parser, label_kind, sprite, strip_md, NAME_ID, PNAME, PID, OTHER  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, '_privado', 'epfinal')
OUT = os.path.join(ROOT, 'src', 'data', 'scenes')

PFX = {'sol': 'sol', 'ayl': 'ayl'}
ANCHORS = {'sol': ['luna', 'ethan', 'frey'], 'ayl': ['xavier', 'lydia', 'ethan']}
# Versión individual: anclas nuevas que solo llevan al final neutro
NEW_ANCHORS = {'sol': ['ryan', 'dani'], 'ayl': ['frey', 'nico']}
ANCHORS_IND = {p: ANCHORS[p] + NEW_ANCHORS[p] for p in ANCHORS}
ANCHOR_NAMES = ['luna', 'ethan', 'frey', 'xavier', 'lydia', 'ryan', 'dani', 'nico']
# La otra protagonista, como personaje, tiene un ancla fija
OTHER_ANCHOR = {'sol': 'luna', 'ayl': 'xavier'}

# Fondos que el guion nombra distinto a los del repo
# CG de los finales: quién lo consigue y con qué ancla
def _anc(p, a):
    return f"anc('{p}') === {('null' if a is None else repr(a))}"
CG_COND = {
    'final_neutro_soledad_1': ('sol', 'true'),
    'final_neutro_ayla_1': ('ayl', 'true'),
    'final_bueno_soledad_1': ('sol', _anc('sol', 'luna')),
    'final_bueno_soledad_2': ('sol', _anc('sol', 'ethan')),
    'final_bueno_soledad_3': ('sol', _anc('sol', 'frey')),
    'final_bueno_soledad_bonus': ('sol', 'true'),
    'final_bueno_ayla_bonus': ('ayl', 'true'),
    'final_bueno_ayla_1': ('ayl', _anc('ayl', 'xavier')),
    'final_bueno_ayla_2': ('ayl', _anc('ayl', 'lydia')),
    'final_bueno_ayla_3': ('ayl', _anc('ayl', 'ethan')),
    'final_bueno_soledad_boda': ('sol', 'true'),
    'final_bueno_ayla_boda': ('ayl', 'true'),
    'final_malo_soledad_1': ('sol', _anc('sol', 'luna')),
    'final_malo_soledad_2': ('sol', _anc('sol', 'ethan')),
    'final_malo_soledad_3': ('sol', _anc('sol', 'frey')),
    'final_malo_soledad_4': ('sol', _anc('sol', None)),
    'final_malo_ayla_1': ('ayl', _anc('ayl', 'xavier')),
    'final_malo_ayla_2': ('ayl', _anc('ayl', 'lydia')),
    'final_malo_ayla_3': ('ayl', _anc('ayl', 'ethan')),
    'final_malo_ayla_4': ('ayl', _anc('ayl', None)),
    # versión individual: anclas nuevas (final neutro)
    'final_neutro_soledad_2': ('sol', _anc('sol', 'ryan')),
    'final_neutro_soledad_3': ('sol', _anc('sol', 'dani')),
    'final_neutro_ayla_2': ('ayl', _anc('ayl', 'frey')),
    'final_neutro_ayla_3': ('ayl', _anc('ayl', 'nico')),
}
GALLERY = os.path.join(ROOT, 'public', 'assets', 'gallery')


BG_ALIAS = {
    'lotus_cafeteria': 'cafeteria_Lotus',
    'habitacion_soledad_noche': 'habitacion_Soledad_noche',
    'habitacion_soledad_dia': 'habitacion_Soledad_dia',
    'gimnasio_astraea': 'astraea_sala_entrenamiento',
    'casa_ryan_dia': 'casa_Ryan_dia',
    'calle_residencial_dia': 'casa_ingrid_exterior_dia|casa_soledad_exterior_dia',
    'residencia_pasillo_dia': 'residencia_habitacion_dia',
}
BGS = set(f[:-5] for f in os.listdir(os.path.join(ROOT, 'public', 'assets', 'backgrounds')) if f.endswith('.webp'))

INITIAL_AF = {
    'sol': {'ethan': 50, 'luna': 50, 'frey': 50, 'ayla': 45, 'padre': 45, 'madre': 45, 'leo': 40,
            'estrella': 15, 'grace': 15, 'noah': 15, 'maven': 10, 'lydia': 10, 'saphire': 5},
    'ayl': {'xavier': 50, 'lydia': 50, 'ethan': 50, 'soledad': 45, 'estrella': 40, 'henrik': 40,
            'ingrid': 35, 'grace': 15, 'aurora': 10, 'nico': 10, 'frey': 5},
}
# Versión individual: lazos antiguos que vuelven (C5)
INITIAL_AF_IND = {'sol': {'ryan': 50, 'dani': 45}, 'ayl': {'frey': 45, 'nico': 45}}

WARN = []


PHONE_RE = re.compile(r'tel[eé]fono|videollamada|por el m[oó]vil|al m[oó]vil|llamada', re.I)


def phone_line(nd, name, aside):
    """Línea de alguien que no está: se oye por teléfono (o por videollamada)."""
    out = {'type': 'phone', 'character': nd.get('character'), 'speakerName': name, 'text': nd['text']}
    if nd.get('expression'):
        out['expression'] = nd['expression']
    out['callLabel'] = 'Videollamada' if 'video' in aside.lower() else 'Al teléfono'
    return out


def warn(msg):
    WARN.append(msg)


SPECIAL_BG = {'pantalla_negra', 'blanco'}


def bg_of(name):
    if not name:
        return None
    if name in SPECIAL_BG:
        return name
    if name.startswith('gris:'):
        b = bg_of(name[5:])
        return f'gris:{b}' if b else None
    name = BG_ALIAS.get(name, name)
    if name.split('|')[-1] in BGS:
        return name
    warn(f'fondo desconocido: {name}')
    return None


def js(v):
    return json.dumps(v, ensure_ascii=False)


def value(v):
    v = v.strip().strip('`').strip()
    if v == 'true':
        return True
    if v == 'false':
        return False
    if re.fullmatch(r'-?\d+', v):
        return int(v)
    return v


def af_key(p, name):
    nid = name.lower().strip()
    nid = {'noah': 'noah'}.get(nid, NAME_ID.get(nid, nid))
    if nid == 'noa':
        nid = 'noah'
    return f'{p}_af_{nid}'


# ── efectos de una opción ────────────────────────────────────────────────
def effects(text, p):
    """'**Ayla +5 · Ethan +5** · flag `x = y`' → (set, increment, onMatch)."""
    st, inc, on_match = {}, {}, {}
    t = strip_md(text.replace('−', '-'))
    for seg in re.split(r'\s*·\s*', t):
        seg = seg.strip()
        if not seg or seg in ('0', '—'):
            continue
        cm = 'si coinciden' in seg
        target = on_match if cm else st
        m = re.match(r'^(?:flag\s+)?`?(\w+)\s*=\s*([^`]+?)`?(?:\s+si coinciden)?$', seg)
        if m:
            target[m.group(1)] = value(m.group(2))
            continue
        m = re.match(r'^(?:flag\s+)?`(\w+)\s*([+-]\d+)`$', seg)
        if m:
            inc[m.group(1)] = int(m.group(2))
            continue
        m = re.match(r'^(?:flag\s+)?`(\w+)`$', seg)
        if m:
            target[m.group(1)] = True
            continue
        m = re.match(r'^(Ancla|Lazo de la escena)\s*([+-]?\s?\d+)$', seg)
        if m:
            d = int(m.group(2).replace(' ', ''))
            if d:
                inc[f'{p}_af_{{@anc}}'] = d
            continue
        m = re.match(r'^([A-ZÁÉÍÓÚ][\wáéíóúñ]+)(?:\s*\((Soledad|Ayla)\))?\s*([+-]?\s?\d+)$', seg)
        if m:
            d = int(m.group(3).replace(' ', ''))
            who = {'Soledad': 'sol', 'Ayla': 'ayl'}.get(m.group(2), p)
            nm = m.group(1).lower()
            if nm in NAME_ID or nm == 'noah':
                if d:
                    inc[af_key(who, m.group(1))] = d
            elif d:
                warn(f'efecto sin tratar: {seg}')
            continue
        # «ancla si acepta», «Henrik se despierta», «Destinatario de la carta +5»…: texto
        if re.search(r'`\w+', seg) and 'ancla_ok' not in seg and 'version' not in seg:
            warn(f'efecto sin tratar: {seg}')
    return st, inc, on_match


# ── condiciones de las etiquetas de rama ─────────────────────────────────
def anc(p):
    return f"anc('{p}')"


def names_in(label):
    low = label.lower()
    return [n for n in ANCHOR_NAMES if re.search(r'\b' + n + r'\b', low)]


def anchor_owner(labels, ctx_p):
    txt = ' '.join(l for l in labels if not re.match(r'^(Soledad|Ayla)\s*·', l)).lower()
    if 'soledad' in txt.split('·')[0] and re.search(r'\bsoledad\b', txt):
        pass
    found = set()
    for n in ANCHOR_NAMES:
        if re.search(r'\b' + n + r'\b', txt):
            found.add(n)
    if found & {'luna', 'frey', 'ryan', 'dani'} and 'nico' not in found:
        return 'sol'
    if found & {'xavier', 'lydia', 'nico'}:
        return 'ayl'
    return ctx_p


def anchor_cond(label, p):
    low = label.lower()
    m = re.match(r'^(soledad|ayla)\s*·', low)
    if m:
        p = 'sol' if m.group(1) == 'soledad' else 'ayl'
    if 'ancla de soledad' in low:
        p = 'sol'
    if 'ancla de ayla' in low:
        p = 'ayl'
    ns = names_in(label)
    if 'sin ancla' in low:
        # «Versión Xavier / Versión Ethan / Sin ancla»: esas anclas o ninguna
        alt = ''.join(f" || {anc(p)} === '{n}'" for n in ns)
        return f'({anc(p)} === null{alt})'
    if not ns:
        warn(f'etiqueta de ancla sin nombre: {label}')
        return 'true'
    expr = ' || '.join(f"{anc(p)} === '{n}'" for n in ns)
    if re.search(r'\bno fue\b|\bno es\b', low):
        return f'!({expr})'
    return f'({expr})'


def letters_of(label):
    m = re.match(r'^Rama\s+([A-F](?:\s*/\s*[A-F])*)', label)
    return re.findall(r"[A-F]", m.group(1)) if m else []


def flag_cond(label):
    if re.match(r'^(Si no|En los demás casos|En cualquier otro caso)\b', label):
        return 'true'
    m = re.search(r'`(\w+)\s*=\s*([^`]+)`', label)
    if not m:
        warn(f'condición sin tratar: {label}')
        return 'true'
    k = m.group(1)
    vals = [value(v) for v in re.split(r'\s*/\s*|\s+o\s+', m.group(2).strip())]
    return '(' + ' || '.join(f'f[{js(k)}] === {js(v)}' for v in vals) + ')'


def cvar_cond(cond):
    parts = re.findall(r'`([^`]+)`', cond)
    key = None
    alts = []
    for part in parts:
        m = re.match(r'(\w+)\s*=\s*(.+)$', part)
        if m:
            key = m.group(1)
            alts.append(f'f[{js(key)}] === {js(value(m.group(2)))}')
        elif key:
            alts.append(f'f[{js(key)}] === {js(value(part))}')
        else:
            alts.append(f'!!f[{js(part)}]')
    return '(' + ' || '.join(alts) + ')' if alts else 'true'


def num_cond(c):
    """'sol_resiste` ≥ 3' → expresión."""
    m = re.search(r'(\w+)`?\s*(≥|<|>|≤)\s*(\d+)', c)
    if not m:
        warn(f'condición numérica sin tratar: {c}')
        return 'false'
    op = {'≥': '>=', '≤': '<=', '<': '<', '>': '>'}[m.group(2)]
    return f'(f[{js(m.group(1))}] ?? 0) {op} {m.group(3)}'


# ── compilador ───────────────────────────────────────────────────────────
def base(track):
    """Pista sin la marca de modalidad («ind:sol» → «sol»)."""
    return re.sub(r'^(ind|multi):', '', track or '')


def canon(options):
    """La opción canon de una lista (la marcada ✅ CANON, o la A)."""
    for o in options:
        if 'CANON' in (o.get('origin') or ''):
            return o
    return next((o for o in options if o['letter'] == 'A'), options[0])


class Ctx(dict):
    def __getattr__(self, k):
        return self.get(k)


class Builder:
    def __init__(self, me, chapter, file_key, scene_id, ind=False):
        self.ind = ind                  # versión individual (una jugadora)
        self.anchors = (ANCHORS_IND if ind else ANCHORS)[me]
        self.me = me                    # 'sol' | 'ayl'
        self.other = OTHER[me]
        self.chapter = chapter
        self.file_key = file_key
        self.scene_id = scene_id
        self.nodes = {}
        self.n = 0
        self.first_scene_nodes = {}     # num de escena → id del primer nodo

    # nodos
    def nid(self, hint='n'):
        self.n += 1
        return f'{hint}{self.n:04d}'

    def add(self, node, nid=None):
        nid = nid or self.nid()
        node = {'id': nid, **node}
        self.nodes[nid] = node
        return nid

    def seq(self, nodes, cont):
        """Encadena una lista de nodos (dicts) hacia cont; devuelve el primero."""
        nxt = cont
        for nd in reversed(nodes):
            if 'next' not in nd:
                nd['next'] = nxt
            nxt = self.add(nd)
        return nxt

    # visibilidad
    def visible(self, track):
        if track.startswith('ind:'):
            return self.ind and self.visible(track[4:])
        if track.startswith('multi:'):
            return not self.ind and self.visible(track[6:])
        return track in ('shared', self.me)

    # ── elementos ──
    def compile(self, items, cont, ctx):
        """Compila hacia atrás. ctx: track, scene_track, owner (de la decisión), joint."""
        # pasada hacia delante: pista de cada elemento y decisión a la que pertenece cada grupo
        plan = []
        track = base(ctx.track or 'shared')
        wrap = ctx.wrap
        eff = lambda t: f'{wrap}:{t}' if wrap else t
        last_dec = ctx.anchor
        last_joint = ctx.joint
        last_by = dict(ctx.last_by or {})
        prev_joint = False
        apart = ctx.apart
        aparts = {}
        for it in items:
            k = it['kind']
            if k == 'bg':
                apart = it.get('apart')
            aparts[id(it)] = apart
            if k == 'trackmark':
                if 'wrap' in it:
                    wrap = it['wrap']
                else:
                    track = it['track']
                continue
            if k == 'sub':
                track = it.get('track') or base(ctx.scene_track)
                plan.append((it, eff(track), last_dec, last_joint, False, last_by, wrap))
                continue
            if k == 'note':
                plan.append((it, eff(track), last_dec, last_joint, False, last_by, wrap))
                continue
            after_joint = prev_joint and k == 'group'
            prev_joint = False
            if k == 'decision':
                last_dec = it['id']
                last_by = {**last_by, it['owner']: it['id']}
            if k == 'joint':
                last_joint = it['id']
                prev_joint = True
            plan.append((it, eff(track), last_dec, last_joint, after_joint, last_by, wrap))
        entry = cont
        i = len(plan) - 1
        while i >= 0:
            it, track, dec, joint, after_joint, lb, w = plan[i]
            k = it['kind']
            # viñetas condicionales seguidas: un solo bloque
            if k == 'cvar':
                j = i
                while j - 1 >= 0 and plan[j - 1][0]['kind'] == 'cvar':
                    j -= 1
                if self.visible(track):
                    entry = self.cvars([p[0] for p in plan[j:i + 1]], entry)
                i = j - 1
                continue
            sub = Ctx(ctx, track=track, anchor=dec, joint=joint, last_by=lb, apart=aparts.get(id(it)), wrap=w)
            if k == 'sync':
                vis = base(track) in ('shared', 'ayl') or self.me == 'sol'
                if self.ind:
                    if self.visible(track):
                        entry = self.upkeep(entry)
                elif vis:
                    entry = self.sync(it, entry)
            elif k == 'joint':
                entry = self.joint(it, entry)
            elif k == 'group' and after_joint:
                entry = self.joint_group(it, entry, sub)
            elif self.visible(track):
                entry = self.item(it, entry, sub)
            i -= 1
        return entry

    def item(self, it, cont, ctx):
        k = it['kind']
        line = it.get('line', 0)
        self.apart = ctx.apart
        if k == 'narr':
            return self.seq([{'type': 'narration', 'character': None, 'text': it['text']}], cont)
        if k == 'dlg':
            return self.seq([self.dialogue(it)], cont)
        if k == 'thought':
            bt = base(ctx.track)
            owner = it['owner'] or (bt if bt != 'shared' else self.me)
            if owner != self.me:
                return cont
            nd = {'type': 'thought', 'character': None, 'text': it['text']}
            if it.get('expr'):
                nd['protagonistExpression'] = it['expr']
            return self.seq([nd], cont)
        if k == 'reply':
            return self.reply(it, cont, ctx)
        if k == 'decision':
            return self.decision(it, cont, ctx)
        if k == 'group':
            return self.group(it, cont, ctx)
        if k == 'voz':
            return self.voz(it, cont)
        if k == 'setflag':
            st, inc, _ = effects(it['text'], self.me)
            nd = {'type': 'set'}
            if st:
                nd['set'] = st
            if inc:
                nd['increment'] = inc
            return self.seq([nd], cont) if len(nd) > 1 else cont
        if k == 'bg':
            # «ESCENARIO:» en mitad de la escena: manda el último leído (se aplica al siguiente nodo con pantalla)
            if it.get('variants'):
                vs = [(a, bg_of(b)) for a, b in it['variants'].items()]
                p = 'ayl' if any(a in ('xavier', 'lydia') for a, _ in vs) else 'sol'
                if p != self.me:
                    return cont
                return self.add({'type': 'cond', 'cases': [], 'else': cont,
                                 '_bgvar': [(f"{anc(p)} === '{a}'", b) for a, b in vs if b]})
            b = bg_of(it.get(self.me) or it.get('all'))
            if not b:
                return cont
            return self.add({'type': 'cond', 'cases': [], 'else': cont, '_bgset': b})
        if k == 'msg':
            # Mensaje de móvil: burbuja de chat centrada con el nombre de quien escribe
            frm = it['frm']
            nd = {'type': 'chat', 'character': NAME_ID.get(frm.lower().split(' y ')[0]), 'speakerName': frm,
                  'text': it['text']}
            dest = it.get('dest') or ''
            if dest.lower().startswith('grupo'):
                nd['isGroup'] = True
                nd['groupName'] = dest
            return self.seq([nd], cont)
        if k == 'call':
            # Llamada: pantalla de llamada con la otra persona (el texto lo ponen sus líneas «al teléfono»)
            frm, to = (it.get('frm') or '').strip(), (it.get('to') or '').strip()
            mine = frm.lower() == PNAME[self.me].lower()
            other = to if mine else frm
            if not mine and to.lower() != PNAME[self.me].lower():
                if it.get('video'):
                    return cont
                return self.seq([{'type': 'narration', 'character': None, 'text': f'{frm} llama a {to}.'}], cont)
            label = 'Videollamada' if it.get('video') else ('Llamando…' if mine else 'Llamada entrante')
            if other == '{ancla}':
                cases = []
                for a in self.anchors:
                    nd = self.add({'type': 'phone', 'character': NAME_ID[a], 'speakerName': a.capitalize(),
                                   'text': None, 'callLabel': label, 'next': cont})
                    cases.append({'if': f"{anc(self.me)} === '{a}'", 'next': nd})
                return self.add({'type': 'cond', 'cases': cases, 'else': cont})
            nd = {'type': 'phone', 'character': self.who_id(other), 'speakerName': other, 'text': None,
                  'callLabel': label}
            return self.seq([nd], cont)
        if k == 'flashback':
            # Recuerdos: fondo blanco con el escenario al 30 %; al acabar se vuelve al fondo de antes
            nodes = []
            for mem in it['memories']:
                nd = {'type': 'narration', 'character': None, 'text': mem['text']}
                b = bg_of(mem['bg'])
                nd['background'] = f'recuerdo:{b}' if b else 'blanco'
                nodes.append(nd)
            if not nodes:
                return cont
            self.n += 1
            nodes[0]['_fb'] = self.n
            nodes[-1]['_fbend'] = self.n
            return self.seq(nodes, cont)
        if k == 'vignette':
            nd = {'type': 'narration', 'character': None, 'text': f'— {it["title"]} —'}
            b = bg_of(it.get('bg'))
            if b:
                nd['background'] = b
            return self.seq([nd], cont)
        if k == 'cg':
            return self.cg(it, cont)
        if k in ('note', 'sub'):
            return cont
        warn(f'{self.file_key}:{line + 1}: elemento sin tratar: {k}')
        return cont

    def cg(self, it, cont):
        """★ Desbloquea CG: cada jugadora consigue la suya (y la de su ancla, si depende de ella)."""
        cases = []
        for cid in [x['id'] for x in it['ids']]:
            if cid not in CG_COND:
                warn(f'{self.file_key}: CG sin condición: {cid}')
                continue
            who, cond = CG_COND[cid]
            if who != self.me:
                continue
            if not os.path.exists(os.path.join(GALLERY, f'gallery_{PID[who]}', cid + '.webp')):
                warn(f'CG sin imagen (no se desbloquea hasta que exista): {cid}')
                continue
            nd = self.add({'type': 'narration', 'character': None, 'plain': True,
                           'text': '✦ Has desbloqueado una imagen para la galería ✦',
                           'unlockImage': cid, 'next': cont})
            cases.append({'if': cond, 'next': nd})
        if not cases:
            return cont
        if len(cases) == 1 and cases[0]['if'] == 'true':
            return cases[0]['next']
        return self.add({'type': 'cond', 'cases': cases, 'else': cont})

    def dialogue(self, it):
        name = it['name']
        low = name.lower()
        cid = NAME_ID.get(low)
        sp = sprite(it['tag'])
        nd = {'type': 'dialogue', 'text': it['text']}
        if low == PNAME[self.me].lower():
            nd['character'] = None
            if sp:
                nd['protagonistExpression'] = sp[2]
            return self.remote(nd, self.me)
        if low == PNAME[self.other].lower() and getattr(self, 'apart', None) and not it.get('remote'):
            return self.remote({'type': 'dialogue', 'character': PID[self.other], 'text': it['text']}, self.other)
        if it.get('remote'):
            # No está en el mismo sitio: solo se oye (o se ve) por el móvil, sin sprite
            out = {'type': 'phone', 'character': self.who_id(name) or cid, 'speakerName': name, 'text': it['text'],
                   'callLabel': 'Videollamada' if it['remote'] == 'video' else 'Llamada'}
            return out
        if cid:
            if cid == 'noa':
                cid = 'noa'
            nd['character'] = cid
            if sp and sp[0] in (cid, 'noah' if cid == 'noa' else cid):
                nd['expression'] = sp[2]
                nd['lookChanges'] = {cid: sp[1]}
            if it.get('aside'):
                if it['aside'].strip().lower() == 'voz':
                    nd['hideSprite'] = True      # solo se oye: sin cuerpo en pantalla
                    return nd
                if PHONE_RE.search(it['aside']):
                    return phone_line(nd, name, it['aside'])
                nd['text'] = f'({it["aside"]}) {nd["text"]}'
            return nd
        # «Maven y Matteo», «Señora»…: nombre libre con el sprite del primero
        first = NAME_ID.get(low.split(' y ')[0])
        nd['character'] = first
        nd['speakerName'] = name
        if it.get('aside') and PHONE_RE.search(it['aside']):
            return phone_line(nd, name, it['aside'])
        if not first:
            nd['character'] = None
            nd = {'type': 'narration', 'character': None, 'text': f'{name}: «{it["text"]}»'}
        return nd

    def who_id(self, name):
        """Id de personaje de un nombre; «Mamá»/«Papá» dependen de la protagonista."""
        low = name.lower().split(' y ')[0].strip()
        fam = {'mamá': {'sol': 'madre', 'ayl': 'ingrid'}, 'mama': {'sol': 'madre', 'ayl': 'ingrid'},
               'papá': {'sol': 'padre', 'ayl': 'henrik'}, 'papa': {'sol': 'padre', 'ayl': 'henrik'}}
        if low in fam:
            return fam[low][self.me]
        return NAME_ID.get(low)

    def remote(self, nd, who):
        """Cada una en su sitio: lo que se dicen va por mensaje o por videollamada, nunca con sprite."""
        ap = getattr(self, 'apart', None)
        if not ap or nd.get('type') != 'dialogue':
            return nd
        if ap == 'chat':
            return {'type': 'chat', 'character': PID[who], 'speakerName': PNAME[who], 'text': nd['text']}
        if who == self.me:
            return nd
        return {'type': 'phone', 'character': PID[who], 'speakerName': PNAME[who], 'text': nd['text'],
                'callLabel': 'Videollamada'}

    def said(self, label, who):
        return self.remote(self._said(label, who), who)

    def other_said(self, label, expr=None):
        """Versión individual: lo que dice o hace la otra, como un personaje más."""
        o = self.other
        t = label.strip()
        key = re.sub(r'^\((.*)\)$', r'\1', t).strip()
        if key in IND_SAID:
            return {'type': 'narration', 'character': None, 'text': IND_SAID[key].replace('{o}', PNAME[o])}
        nd = self._said(t, o)
        if nd['type'] == 'narration':
            body = t.strip('() ')
            warn(f'acción de {PNAME[o]} sin pasar a tercera persona: {body}')
            nd = {'type': 'narration', 'character': None, 'text': f'{PNAME[o]}: {body[0].lower() + body[1:]}' if body else ''}
        elif expr:
            nd['expression'] = expr
            nd['lookChanges'] = {PID[o]: 'arc2'}
        return self.remote(nd, o)

    def _said(self, label, who):
        """Nodo con la frase elegida: diálogo si va entre «», narración si es una acción."""
        t = label.strip()
        if t.startswith('«') or t.startswith('"'):
            body = t
            m = re.match(r'^(\(.*?\))\s*(«.*)$', t)
            if m:
                body = m.group(2)
            body = body.strip('«»" ')
            return {'type': 'dialogue', 'character': None if who == self.me else PID[who], 'text': body}
        m = re.match(r'^\((.*)\)\s*(«.*»)?$', t)
        if m and m.group(2):
            return {'type': 'dialogue', 'character': None if who == self.me else PID[who],
                    'text': m.group(2).strip('«» ')}
        if who != self.me:
            return {'type': 'narration', 'character': None, 'plain': True,
                    'text': f'Lo que ha elegido {PNAME[who]}: «{t.strip("() ")}»'}
        return {'type': 'narration', 'character': None, 'text': t.strip('() ')}

    def reply(self, it, cont, ctx):
        owner = it['owner']
        rid = it['id']
        if owner == self.me:
            choices = []
            for o in it['options']:
                line_node = self.seq([self.said(o['label'], owner)], cont)
                choices.append({'label': o['label'], 'set': {rid: o['letter']}, 'next': line_node})
            nd = {'type': 'choice', 'heading': '¿QUÉ DICES?', 'text': None, 'choices': choices, 'pos': it['line'],
                  'keepCall': True}
            if it.get('expr'):
                nd['protagonistExpression'] = it['expr']
            return self.add(nd)
        if self.ind:
            # La otra es un personaje más: dice su réplica canon
            o = canon(it['options'])
            return self.seq([{'type': 'set', 'set': {rid: o['letter']}}, self.other_said(o['label'], it.get('expr'))], cont)
        branches = {o['letter']: self.seq([self.said(o['label'], owner)], cont) for o in it['options']}
        return self.add({'type': 'partner', 'pick': rid, 'owner': PID[owner], 'kind': 'reply', 'pos': it['line'],
                         'branches': branches, 'next': branches.get('A', cont)})

    def decision(self, it, cont, ctx):
        owner = it['owner']
        did = it['id']
        hook = HOOKS.get(did, {})
        if owner != self.me and self.ind:
            o = canon(it['options'])
            st, inc, _ = effects(o['effect'], owner)
            nd = {'type': 'set', 'set': {did: o['letter'], **st}}
            if inc:
                nd['increment'] = inc
            return self.seq([nd, self.other_said(o['label'])], cont)
        if owner != self.me:
            branches = {}
            for o in it['options']:
                branches[o['letter']] = self.seq([self.said(o['label'], owner)], cont)
            return self.add({'type': 'partner', 'pick': did, 'owner': PID[owner], 'kind': 'decision', 'pos': it['line'],
                             'question': it['question'], 'branches': branches, 'next': branches.get('A', cont)})
        after = cont
        if hook.get('after'):
            after = hook['after'](self, cont)
        choices = []
        as_reply = self.ind and did in IND_REPLY
        for o in it['options']:
            if '🔷' in (o.get('origin') or '') and not self.ind:
                continue          # opción solo de la versión individual
            st, inc, _ = effects(o['effect'], owner)
            st = {did: o['letter'], **st}
            ch = {'label': o['label'], 'set': st, 'next': after}
            if inc and not as_reply:
                ch['increment'] = inc
            choices.append(ch)
        if hook.get('choices'):
            hook['choices'](self, choices)
        nd = {'type': 'choice', 'text': it['question'], 'choices': choices, 'pos': it['line']}
        if as_reply:
            nd = {'type': 'choice', 'heading': '¿QUÉ DICES?', 'text': None, 'choices': choices, 'pos': it['line']}
        entry = self.add(nd)
        if it.get('cond'):
            # Decisión que solo sale si se cumple algo (escenas nuevas de la versión individual)
            entry = self.add({'type': 'cond', 'cases': [{'if': it['cond'], 'next': entry}], 'else': cont})
        if hook.get('before'):
            entry = hook['before'](self, entry, cont)
        return entry

    def group(self, g, cont, ctx):
        cases = g['cases']
        kinds = [label_kind(c['label']) for c in cases]
        p = base(ctx.track) if base(ctx.track) in ('sol', 'ayl') else self.me
        dec_owner = None
        if g.get('anchor') and not g['anchor'].startswith('mp_'):
            ctx = Ctx(ctx, anchor=g['anchor'])
        if ctx.anchor:
            dec_owner = 'sol' if ctx.anchor.startswith('sol_') else 'ayl' if ctx.anchor.startswith('ayl_') else None
        # Todo etiquetas libres («→ Soledad», «→ Ayla», «→ Xavier»): se leen seguidas
        if all(k.startswith('other:') for k in kinds) and not any(c['label'] in ('Luna', 'Sus padres') for c in cases):
            entry = cont
            for c in reversed(cases):
                lab = c['label']
                if lab in ('Soledad', 'Ayla') and PNAME[self.me] != lab and False:
                    continue
                entry = self.compile(c['items'], entry, Ctx(ctx))
            return entry
        anchor_p = anchor_owner([c['label'] for c in cases if label_kind(c['label']) == 'anchor'],
                                dec_owner or p)
        conds = []
        for c, k in zip(cases, kinds):
            lab = c['label']
            pre = []
            if k == 'dec':
                if lab.startswith('Todas'):
                    expr = 'true'
                else:
                    ls = letters_of(lab)
                    if not ctx.anchor:
                        warn(f'{self.file_key}:{c["line"] + 1}: rama sin decisión: {lab}')
                        expr = 'true'
                    else:
                        expr = '(' + ' || '.join(f'f[{js(ctx.anchor)}] === {js(x)}' for x in ls) + ')'
                    rest = re.sub(r'^Rama\s+[A-F](?:\s*/\s*[A-F])*\s*·?\s*', '', lab)
                    if re.match(r'((Soledad|Ayla)\s*·\s*)?(variante|versión)\b', rest, re.I):
                        expr = f'{expr} && {anchor_cond(rest, dec_owner or anchor_p)}'
            elif k == 'anchor':
                expr = anchor_cond(lab, anchor_p)
            elif k == 'aff':
                m = re.match(r'^Si\s+(.+?)\s*(≥|<)\s*(\d+)', lab)
                who, op, n = m.group(1), m.group(2), int(m.group(3))
                q = dec_owner or p
                mm = re.match(r'(\w+)\s*[–-]\s*(Soledad|Ayla)', who)
                if mm:
                    who, q = mm.group(1), 'sol' if mm.group(2) == 'Soledad' else 'ayl'
                key = af_key(q, who)
                expr = f'(f[{js(key)}] ?? 0) {">=" if op == "≥" else "<"} {n}'
                if 'acepta' in lab and q == self.me:
                    if who.lower() == 'ethan':
                        pre.append({'type': 'set', 'expr': {f'{q}_ethan_ts': 'Date.now()'}})
                if 'se niega' in lab and q == self.me:
                    pre.append({'type': 'set', 'set': {f'{q}_compromiso': 'rechazado'}})
            elif k == 'flag':
                expr = flag_cond(lab)
            elif k == 'joint':
                jid = g['anchor'] if (g.get('anchor') or '').startswith('mp_') else (ctx.joint if ctx.in_joint else None)
                expr = self.joint_cond(lab, jid, ctx.last_by or {})
            elif lab == 'Luna':
                expr = f"{anc('sol')} !== 'luna'"
            elif lab == 'Sus padres':
                expr = f"{anc('sol')} === 'luna'"
            else:
                warn(f'{self.file_key}:{c["line"] + 1}: etiqueta sin tratar: {lab}')
                expr = 'true'
            target = self.compile(c['items'], cont, Ctx(ctx))
            if pre:
                target = self.seq(pre, target)
            conds.append({'if': expr, 'next': target})
        return self.add({'type': 'cond', 'cases': conds, 'else': cont})

    def joint_cond(self, lab, jid, last_by):
        if jid:
            s, a = f'f[{js(jid + "_sol")}]', f'f[{js(jid + "_ayl")}]'
        else:
            # decisiones por turnos (no conjuntas): la última de cada una
            if 'sol' not in last_by or 'ayl' not in last_by:
                warn(f'rama de las dos sin decisiones: {lab}')
            s, a = f'f[{js(last_by.get("sol", "?"))}]', f'f[{js(last_by.get("ayl", "?"))}]'
        m = re.match(r'^(?:([AB]) \+ ([AB])|Soledad ([AB]) (?:\+|y) Ayla ([AB]))', lab)
        if m:
            x, y = (m.group(1), m.group(2)) if m.group(1) else (m.group(3), m.group(4))
            return f"{s} === '{x}' && {a} === '{y}'"
        if lab.startswith('Las dos A'):
            return f"{s} === 'A' && {a} === 'A'"
        if lab.startswith('Coinciden'):
            return f'{s} === {a}'
        if lab.startswith('No coinciden') or lab.startswith('Cualquier otra'):
            return 'true'
        m = re.match(r'^(Soledad|Ayla) ([A-C](?:\s*/\s*[A-C])*)', lab)
        if m:
            v = s if m.group(1) == 'Soledad' else a
            return '(' + ' || '.join(f"{v} === '{x}'" for x in re.findall('[A-C]', m.group(2))) + ')'
        warn(f'rama conjunta sin tratar: {lab}')
        return 'true'

    def joint_group(self, g, cont, ctx):
        """Tras una conjunta: «Soledad X» lo ve Soledad, «Ayla X» lo ve Ayla, el resto las dos."""
        parts = {'sol': [], 'ayl': [], 'both': []}
        for c in g['cases']:
            m = re.match(r'^(Soledad|Ayla) [A-C](?:\s*/\s*[A-C])*$', c['label'])
            parts['sol' if m and m.group(1) == 'Soledad' else 'ayl' if m else 'both'].append(c)
        entry = cont
        if parts['both']:
            entry = self.group({**g, 'cases': parts['both']}, entry, Ctx(ctx, track='shared', in_joint=True))
        if parts[self.me]:
            entry = self.group({**g, 'cases': parts[self.me]}, entry, Ctx(ctx, track=self.me, in_joint=True))
        return entry

    def joint_ind(self, it, cont):
        """Versión individual: decisión propia; la otra elige la canon si tu afinidad con ella llega a 60."""
        me, o = self.me, self.other
        jid = it['id']
        rule_t = it['rule'].lower()
        rule = 'none' if 'ningún caso' in rule_t else 'bothA' if 'las dos eligen a' in rule_t else 'match'
        cracks = rule != 'none' and 'final malo no hay grieta' not in rule_t
        theirs_opts = it['options'][o]
        T = f"((f.{me}_af_{PID[o]} ?? 0) >= 60 ? 'A' : 'B')"
        on_match = {}
        for x in theirs_opts:
            on_match.update(effects(x['effect'], o)[2])
        # lo que elige la otra y si se abre grieta
        reveal_cases = []
        crack_line = self.seq([{'type': 'narration', 'character': None, 'plain': True,
                                'text': 'Se abre una grieta entre las dos.'}], cont)
        calm_line = self.seq([{'type': 'narration', 'character': None, 'plain': True,
                               'text': 'Sin grieta: seguís a la par.'}], cont)
        after = self.add({'type': 'cond', 'cases': [{'if': f'f[{js(jid + "_grieta")}] === true', 'next': crack_line}],
                          'else': calm_line}) if cracks else cont
        for x in theirs_opts:
            if x['letter'] not in ('A', 'B'):
                continue
            reveal_cases.append({'if': f"f[{js(jid + '_' + o)}] === '{x['letter']}'",
                                 'next': self.seq([self.other_said(x['label'])], after)})
        reveal = self.add({'type': 'cond', 'cases': reveal_cases, 'else': after})
        choices = []
        for x in it['options'][me]:
            st, inc, om = effects(x['effect'], me)
            on_match.update(om)
            X = x['letter']
            crack = 'false'
            if cracks:
                crack = f"!('{X}' === 'A' && {T} === 'A')" if rule == 'bothA' else f"'{X}' !== {T}"
            ex = {f'{jid}_{o}': T, f'{jid}_grieta': f'({crack})',
                  'mp_grietas': f'(f.mp_grietas ?? 0) + (({crack}) ? 1 : 0)'}
            for k, v in on_match.items():
                ex[k] = f"({T} === '{X}') ? {js(v)} : (f[{js(k)}] ?? null)"
            ch = {'label': x['label'], 'set': {f'{me}_{jid}': X, f'{jid}_{me}': X, **st}, 'expr': ex, 'next': reveal}
            if inc:
                ch['increment'] = inc
            choices.append(ch)
        return self.add({'type': 'choice', 'heading': 'DECISIÓN CLAVE', 'text': it['questions'][me],
                         'choices': choices, 'pos': it['line']})

    def joint(self, it, cont):
        if self.ind:
            return self.joint_ind(it, cont)
        jid = it['id']
        mine = it['options'][self.me]
        theirs = it['options'][self.other]
        rule_t = it['rule'].lower()
        if 'ningún caso' in rule_t:
            rule = 'none'
        elif 'las dos eligen a' in rule_t:
            rule = 'bothA'
        else:
            rule = 'match'
        cracks = rule != 'none' and 'final malo no hay grieta' not in rule_t
        on_match = {}
        choices = []
        for o in mine:
            st, inc, om = effects(o['effect'], self.me)
            on_match.update(om)
            ch = {'label': o['label'], 'set': {f'{self.me}_{jid}': o['letter'], **st}, 'next': cont}
            if inc:
                ch['increment'] = inc
            choices.append(ch)
        for o in theirs:
            _, _, om = effects(o['effect'], self.other)
            on_match.update(om)
        nd = {'type': 'choice', 'heading': 'DECISIÓN CONJUNTA', 'text': it['questions'][self.me], 'choices': choices,
              'pos': it['line'],
              'joint': {'id': jid, 'rule': rule, 'cracks': cracks, 'onMatch': on_match,
                        'theirs': [{'letter': o['letter'], 'label': o['label']} for o in theirs],
                        'question': it['questions'][self.other]}}
        entry = self.add(nd)
        return entry

    def sync(self, it, cont):
        return self.add({'type': 'sync', 'pos': it['line'], 'next': self.upkeep(cont)})

    def upkeep(self, cont):
        """Tras cada espera: rama según grietas y quién se queda con Ethan."""
        me = self.me
        if self.ind:
            exprs = {'mp_rama': "(f.mp_grietas ?? 0) >= 3 ? 'malo' : (f.mp_grietas ?? 0) >= 1 ? 'neutro' : 'bueno'",
                     'mp_ethan_con': f"f.{me}_compromiso === 'ethan' ? '{PID[me]}' : '{PID[self.other]}'"}
            if self.chapter < 3:
                exprs['mp_musica'] = "(f.mp_grietas ?? 0) >= 3 ? 'malo' : (f.mp_musica ?? null)"
            return self.seq([{'type': 'set', 'expr': exprs}], cont)
        exprs = {
            'mp_rama': "(f.mp_grietas ?? 0) >= 3 ? 'malo' : (f.mp_grietas ?? 0) >= 1 ? 'neutro' : 'bueno'",
            'mp_ethan_con': ("(f.sol_compromiso === 'ethan' && f.ayl_compromiso === 'ethan')"
                             " ? ((f.sol_ethan_ts ?? 0) <= (f.ayl_ethan_ts ?? 0) ? 'soledad' : 'ayla')"
                             " : f.sol_compromiso === 'ethan' ? 'soledad' : f.ayl_compromiso === 'ethan' ? 'ayla'"
                             " : (f.mp_ethan_con ?? null)"),
        }
        if self.chapter < 3:
            exprs['mp_musica'] = "(f.mp_grietas ?? 0) >= 3 ? 'malo' : (f.mp_musica ?? null)"
        fix = {f'{me}_compromiso': (f"f.{me}_compromiso === 'ethan' && f.mp_ethan_con && f.mp_ethan_con !== '{PID[me]}'"
                                     f" ? 'rechazado' : (f.{me}_compromiso ?? null)")}
        return self.seq([{'type': 'set', 'expr': exprs}, {'type': 'set', 'expr': fix}], cont)

    def voz(self, it, cont):
        mine = [v for v in it['variants'] if v['owner'] == self.me]
        if not mine:
            return cont
        cases = []
        for v in mine:
            c = v['cond'].lower()
            if it['ckind'] == 'rama':
                r = {'buena': 'bueno', 'neutra': 'neutro', 'mala': 'malo'}.get(c.split()[0], c)
                expr = f"(f.mp_rama ?? 'bueno') === '{r}'"
            elif it['ckind'] == 'grietas':
                expr = ("(f.mp_grietas ?? 0) === 0" if c.startswith('0') else
                        "(f.mp_grietas ?? 0) === 1" if c.startswith('1') else "(f.mp_grietas ?? 0) >= 2")
            else:
                expr = num_cond(v['cond'])
            nd = {'type': 'thought', 'character': None, 'text': v['text']}
            if v.get('expr'):
                nd['protagonistExpression'] = v['expr']
            cases.append({'if': expr, 'next': self.seq([nd], cont)})
        return self.add({'type': 'cond', 'cases': cases, 'else': cont})

    def cvars(self, cvs, cont):
        cases = []
        always = []
        default = cont
        for cv in cvs:
            nd = {'type': 'narration', 'character': None, 'text': cv['text']}
            if cv['when'] == 'En los demás casos':
                default = self.seq([nd], cont)
            elif cv['when'] == 'En cualquier caso':
                always.append(nd)
            else:
                expr = cvar_cond(cv['cond'])
                if cv['when'] == 'Sin':
                    expr = f'!{expr}'
                cases.append({'if': expr, 'nd': nd})
        after = self.seq(always, cont) if always else cont
        if default is cont:
            default = after
        conds = [{'if': c['if'], 'next': self.seq([c['nd']], after)} for c in cases]
        return self.add({'type': 'cond', 'cases': conds, 'else': default})

    # ── escenas ──
    def scene(self, sc, cont, hora_bg):
        meta = sc['meta']
        track = meta['track']
        notes = ' '.join(it['text'] for it in sc['items'] if it['kind'] == 'note')
        first = next((it for it in sc['items'] if it['kind'] == 'bg'), None)
        bg = None
        if first is not None:
            bg = 'pantalla_negra' if first.get('variants') else bg_of(first.get(self.me) or first.get('all'))
        hm = re.search(r'HORA:\*\*\s*([^>]*?)(?:\s*>|$)', notes)
        hora = strip_md(hm.group(1)) if hm else ''
        ctx = Ctx(track=track, scene_track=track, anchor=None, joint=None)
        num = meta['num']
        # Escena compartida o mía: cartel con la hora; si no es mía, solo lo compartido que lleve dentro
        mine = track in ('shared', self.me)
        entry = self.compile(sc['items'], cont, ctx)
        hook = SCENE_HOOKS.get((self.chapter, num, track if track != 'shared' else 'shared'))
        if hook and mine:
            entry = hook(self, entry)
        if not mine:
            return entry
        t = re.match(r'^(\w+)[^,]*,\s*(\d{1,2}:\d\d)', hora)
        title = meta['title']
        head = f'{t.group(1)}, {t.group(2)} · {title}' if t else f'{title}'
        nd = {'type': 'narration', 'character': None, 'text': head}
        if bg:
            nd['background'] = bg
        elif 'sin escenario' in notes:
            nd['background'] = None
        nid = f'scene_{num}' if f'scene_{num}' not in self.nodes else None
        nd['next'] = entry
        return self.add(nd, nid)


# ── reglas especiales por decisión ───────────────────────────────────────
def ethan_gray(me):
    def f(b, choices):
        if b.ind:
            return        # en la versión individual Ethan puede ser ancla en las dos rutas
        for ch in choices:
            if ch['set'].get(f'{me}_compromiso') == 'ethan':
                o = OTHER[me]
                ch['disabledIf'] = f"f.{o}_compromiso === 'ethan'"
                ch['disabledLabel'] = f'Ethan ya se lo ha prometido a {PNAME[o]}'
    return f


def midnight(me):
    ok_expr = f"(f[`{me}_af_${{anc('{me}')}}`] ?? 0) >= 80"
    if me == 'sol':
        ok_expr += " && (anc('sol') !== 'luna' || f.sol_perdona_luna !== false)"
    no_hand = 'No hay ninguna mano a la que tender la tuya.' if me == 'sol' else 'No hay nadie fuera del tiempo para ti.'

    def choices(b, chs):
        for ch in chs:
            if ch['set'][f'{me}_epfinalc2_d25'] == 'A':
                ch['expr'] = {f'{me}_ancla_ok': f"({ok_expr}) ? 'si' : 'no'"}
            else:
                ch['set'][f'{me}_version'] = 'sin_ancla'

    def before(b, entry, cont):
        alone = b.seq([{'type': 'narration', 'character': None, 'text': no_hand},
                       {'type': 'set', 'set': {f'{me}_version': 'sin_ancla'}}], cont)
        has = ' || '.join(f"f.{me}_compromiso === '{v}'" for v in b.anchors)
        return b.add({'type': 'cond', 'cases': [{'if': has, 'next': entry}], 'else': alone})
    return {'choices': choices, 'before': before}


def luna_forgive_after(b, cont):
    return b.seq([{'type': 'set', 'expr': {'sol_compromiso': "f.sol_perdona_luna === false && f.sol_compromiso === 'luna' ? 'roto' : (f.sol_compromiso ?? null)"}}], cont)


def promise_after(me):
    """Con tu ancla: si había que volver a pedirlo, acepta aquí con 70."""
    def after(b, cont):
        valid = b.anchors
        has = ' || '.join(f"f.{me}_compromiso === '{v}'" for v in valid)
        lazo = f'f.{me}_lazo'
        yes = b.seq([{'type': 'dialogue', 'characterFlag': f'{me}_lazo', 'character': None, 'text': 'Vale. Ahora sí. Te sujeto.'},
                     {'type': 'set', 'expr': {f'{me}_compromiso': lazo,
                                              f'{me}_ethan_ts': f"{lazo} === 'ethan' ? Date.now() : (f.{me}_ethan_ts ?? null)"}}], cont)
        no = b.seq([{'type': 'narration', 'character': None, 'text': 'Se lo vuelve a pedir. Le dice que no, con mucho cariño. Esta noche no tiene ancla.'}], cont)
        return b.add({'type': 'cond', 'cases': [{'if': has, 'next': cont},
                                                 {'if': f"(f[`{me}_af_${{{lazo}}}`] ?? 0) >= 70", 'next': yes}],
                      'else': no})
    return after


HOOKS = {
    'sol_epfinalc1_d25': {'choices': ethan_gray('sol')},
    'ayl_epfinalc1_d25': {'choices': ethan_gray('ayl')},
    'sol_epfinalc2_d02': {'after': luna_forgive_after},
    'sol_epfinalc2_d05': {'after': promise_after('sol')},
    'ayl_epfinalc2_d06': {'after': promise_after('ayl')},
    'sol_epfinalc2_d25': midnight('sol'),
    'ayl_epfinalc2_d25': midnight('ayl'),
}


def reask_hook(me):
    """Capítulo 2, «Con tu ancla»: se fija el lazo de la escena (y se vuelve a pedir si hace falta)."""
    def hook(b, entry):
        valid = b.anchors
        has = ' || '.join(f"f.{me}_compromiso === '{v}'" for v in valid)
        keep = b.seq([{'type': 'set', 'expr': {f'{me}_lazo': f'f.{me}_compromiso'}}], entry)
        o = OTHER[me]
        choices = []
        for v in valid:
            ch = {'label': f'({NAME_ID[v].capitalize() if v != "ethan" else "Ethan"}.)', 'set': {f'{me}_lazo': v}, 'next': entry}
            if v == 'ethan' and not b.ind:
                ch['disabledIf'] = f"f.mp_ethan_con === '{PID[o]}' || f.{o}_compromiso === 'ethan'"
                ch['disabledLabel'] = f'Ethan ya se lo ha prometido a {PNAME[o]}'
            choices.append(ch)
        ask = b.add({'type': 'choice', 'text': 'Todavía no tienes ancla. ¿A quién se lo vuelves a pedir?', 'choices': choices})
        return b.add({'type': 'cond', 'cases': [{'if': has, 'next': keep}], 'else': ask})
    return hook


def patio_hook(b, entry):
    if b.ind:
        return entry      # lo fija upkeep
    return b.seq([{'type': 'set', 'expr': {'mp_ethan_con': "f.mp_ethan_con ?? ((f.sol_af_ethan ?? 0) >= (f.ayl_af_ethan ?? 0) ? 'soledad' : 'ayla')"}}], entry)


SCENE_HOOKS = {
    (2, '3', 'sol'): reask_hook('sol'),
    (2, '3', 'ayl'): reask_hook('ayl'),
    (2, '6', 'shared'): patio_hook,
}


# ── capítulos ────────────────────────────────────────────────────────────
def defaults(me=None, ind=False):
    d = {'mp_grietas': 0, 'mp_rama': 'bueno'}
    for p, tab in INITIAL_AF.items():
        for k, v in tab.items():
            d[f'{p}_af_{k}'] = v
    if ind:
        for k, v in INITIAL_AF_IND[me].items():
            d[f'{me}_af_{k}'] = v
        # B2: la otra protagonista llega con su ancla fija
        o = OTHER[me]
        a = OTHER_ANCHOR[o]
        d.update({f'{o}_compromiso': a, f'{o}_lazo': a, f'{o}_af_{a}': 90, f'{o}_ancla_ok': 'si'})
        if o == 'sol':
            d['sol_perdona_luna'] = True
    return d


# Versión individual: decisiones señuelo antiguas que pasan a réplica (máximo 30 decisiones por capítulo)
IND_REPLY = {'sol_epfinalc1_d14', 'sol_epfinalc1_d16', 'ayl_epfinalc1_d12', 'ayl_epfinalc1_d24'}
# Versión individual: cómo se cuenta una acción de la otra (opción en segunda persona → narración)
IND_SAID = {
    # Soledad, vista desde la ruta de Ayla
    'Te lo pones.': 'Soledad se pone el auricular.',
    'Te pones en el centro, al lado de Luna, con los brazos a la vista.': 'Soledad se pone en el centro, al lado de Luna, con los brazos a la vista.',
    'Le sujetas tú la taza, delante de todos.': 'Soledad le sujeta la taza a Ethan, delante de todos.',
    'Bailas. Fatal. Delante de todo el Lotus.': 'Soledad baila. Fatal. Delante de todo el Lotus.',
    'Lo coges y te lo quedas.': '{o} coge el ramo y se lo queda.',
    'Lo coges y se lo das a Ayla.': 'Soledad coge el ramo y te lo da.',
    'Con tu ancla.': 'Soledad baila con su ancla.',
    'La bañera de bolas de Grace.': 'Soledad guarda la viñeta de la bañera de bolas de Grace.',
    'Pones tu mano contra la suya, a través del agua.': 'Soledad pone su mano contra la tuya, a través del agua.',
    'La empapas en tinta y la empujas hacia arriba, a través del agua.': 'Soledad empapa su carta en tinta y la empuja hacia arriba, a través del agua.',
    'Le dices adiós con la mano. No adiós: hasta luego.': 'Soledad te dice adiós con la mano. No adiós: hasta luego.',
    'Te acuerdas más fuerte. De Ayla, de Xavier, de todos. Uno a uno.': 'Soledad se acuerda más fuerte. De ti, de Xavier, de todos. Uno a uno.',
    'Al final de la carta, debajo de tu firma: tu nombre en griego, que ahora sí sabes leer.': 'Soledad deja caer la última gota al final de su carta, debajo de la firma: su nombre en griego, que ahora sí sabe leer.',
    'Le calientas la piedra donde está sentada. Un poco. Lo justo.': 'Soledad le calienta a Luna la piedra donde está sentada. Un poco. Lo justo.',
    'Que no estás tan sola como Ona quería.': 'Soledad siente que no está tan sola como Ona quería.',
    'Las miras una a una y dices sus nombres en voz alta, para que no se te olviden.': 'Soledad mira las viñetas una a una y dice sus nombres en voz alta, para que no se le olviden.',
    'Lo quemáis juntas en el fregadero de la cocina.': 'Soledad y Grace queman el expediente juntas en el fregadero de la cocina.',
    'La puerta, con todos en el umbral.': 'Soledad dibuja la puerta de la sede, con todos en el umbral.',
    '«Todos están. Con algo de menos. Pero están.»': 'Soledad escribe en la página: «Todos están. Con algo de menos. Pero están.»',
    # Ayla, vista desde la ruta de Soledad
    'Le aprietas la mano a Soledad por debajo de la mesa.': 'Ayla te aprieta la mano por debajo de la mesa.',
    'Pones el temporizador y corres a ponerte con todos.': 'Ayla pone el temporizador y corre a ponerse con todos.',
    'La canción de la furgoneta. La que cantabais fatal.': 'Ayla pone la canción de la furgoneta. La que cantabais fatal.',
    'Le coges la mano. No dices nada.': 'Ayla te coge la mano. No dice nada.',
    'Te levantas y sacas a Soledad a bailar entre las mesas.': 'Ayla se levanta y te saca a bailar entre las mesas.',
    'A quien te sujetó, sin avisar.': 'Ayla le hace una foto a quien la sujetó, sin avisar.',
    'Lo coges y se lo das a Soledad.': 'Ayla coge el ramo y te lo da.',
    'Bailas con tu ancla.': 'Ayla baila con su ancla.',
    'La exposición de Xavier, con tu cara en todas las paredes.': 'Ayla guarda la foto de la exposición de Xavier, con su cara en todas las paredes.',
    'Pones la mano abierta sobre el agua.': 'Ayla pone la mano abierta sobre el agua.',
    'La sueltas al segundo exacto, para que se escape del tiempo.': 'Ayla suelta su foto al segundo exacto, para que se escape del tiempo.',
    'Le dices hasta luego. Con la boca, sin voz, para que lo lea.': 'Ayla te dice hasta luego. Con la boca, sin voz, para que lo leas.',
    'Le pones la mano en la espalda. Un segundo exacto.': 'Ayla le pone a Lydia la mano en la espalda. Un segundo exacto.',
    'Paras el tiempo un segundo para que tu madre se ría. Le pones la radio, en la emisora noruega.': 'Ayla para el tiempo un segundo para que su madre se ría. Le pone la radio, en la emisora noruega.',
    'Le apoyas la cabeza en el hombro. Un segundo.': 'Ayla le apoya a Xavier la cabeza en el hombro. Un segundo.',
    'Que estás fuera de foco. Pero no fuera de la foto.': 'Ayla siente que está fuera de foco. Pero no fuera de la foto.',
    'Les haces una foto a cada uno, con el truco de tu padre, para que algo de ellos se quede contigo.': 'Ayla les hace una foto a cada uno, con el truco de su padre, para que algo de ellos se quede con ella.',
    'A todos en la puerta. Con temporizador, para salir tú también.': 'Ayla fotografía a todos en la puerta. Con temporizador, para salir ella también.',
    'La revelas igual. Lo velado también es una foto.': 'Ayla la revela igual. Lo velado también es una foto.',
}


CH_META = {
    1: {'file': 'cap1', 'title': 'La llamada'},
    2: {'file': 'cap2', 'title': 'La cueva'},
    'b': {'file': 'cap3_bueno', 'title': 'Final bueno'},
    'n': {'file': 'cap3_neutro', 'title': 'Final neutro'},
    'm': {'file': 'cap3_malo', 'title': 'Final malo'},
}
SID = {'sol': 'sol', 'ayl': 'ayla'}
ENDING_KEY = {'b': 'bueno', 'n': 'neutro', 'm': 'malo'}


def sid_of(me, chapter, key='', ind=False):
    return f'{"epi" if ind else "epf"}_c{chapter}{key}_{SID[me]}'


def scenes_of(file):
    p = Parser(open(os.path.join(SRC, file + '.md'), encoding='utf-8').read(), file)
    sc = p.parse()
    WARN.extend(w for w in p.warnings if 'convergencia suelta' not in w)
    return [s for s in sc if s['meta']['kind'] == 'scene']


def chapter_end(b, texts, cont, endline):
    cases = [{'if': f"f.{key} === '{val}'", 'next': b.seq([{'type': 'narration', 'character': None, 'text': t}], cont)}
             for key, val, t in texts]
    return b.add({'type': 'cond', 'cases': cases, 'else': cont})


def build_chapter(me, key, ind=False):
    meta = CH_META[key]
    chapter = key if isinstance(key, int) else 3
    sid = sid_of(me, chapter, '' if chapter < 3 else key, ind)
    b = Builder(me, chapter, meta['file'], sid, ind)
    slot = {'slot': 'ind'} if ind else {}
    scenes = scenes_of(meta['file'])
    end_pos = 10 ** 6

    # final del capítulo
    final = b.add({'type': 'narration', 'character': None, 'text': f'Fin del capítulo {chapter} — «{meta["title"]}»' if chapter < 3 else 'Fin del episodio final',
                   'next': None, 'endEpisode': True})
    save = b.add({'type': 'state', 'op': 'save', **slot, 'next': final})
    if chapter == 3:
        # Galería de finales: se marca este final (con el ancla de la protagonista)
        save = b.add({'type': 'state', 'op': 'ending', 'final': ENDING_KEY[key], 'next': save})
    tail = save
    if chapter == 1:
        tail = chapter_end(b, [
            ('mp_rama', 'bueno', 'En la oscuridad se oye una pluma rascando papel y el tic de un reloj, al mismo compás.'),
            ('mp_rama', 'neutro', 'Se oye la pluma y se oye el reloj. Pero no van al mismo compás.'),
            ('mp_rama', 'malo', 'Solo se oye el reloj. La pluma se ha callado.'),
        ], save, end_pos)
        tail = b.upkeep(tail) if ind else b.add({'type': 'sync', 'pos': end_pos, 'next': b.upkeep(tail)})
    if chapter == 2:
        tail = chapter_end(b, [
            ('mp_final', 'bueno', 'En el blanco, dos manos agarradas. Ninguna suelta.'),
            ('mp_final', 'neutro', 'En el blanco, dos manos agarradas. Una tiembla.'),
            ('mp_final', 'malo', 'En el blanco, una mano abierta. No la coge nadie.'),
        ], save, end_pos)
        resol = {
            'type': 'set', 'expr': {
                'mp_final': ("f.sol_version === 'sin_ancla' || f.ayl_version === 'sin_ancla' ? 'malo'"
                             " : (f.mp_grietas ?? 0) >= 3 ? 'malo' : (f.mp_grietas ?? 0) >= 1 ? 'neutro'"
                             " : (f.sol_ancla_ok === 'si' && f.ayl_ancla_ok === 'si') ? 'bueno' : 'neutro'"),
            }}
        if ind:
            # C2: sin ancla → malo; ancla nueva → neutro; luego grietas y el ancla a medianoche
            new = ' || '.join(f"anc('{me}') === '{a}'" for a in NEW_ANCHORS[me])
            resol = {'type': 'set', 'expr': {
                'mp_final': (f"f.{me}_version === 'sin_ancla' || anc('{me}') === null ? 'malo'"
                             f" : ({new}) ? 'neutro'"
                             " : (f.mp_grietas ?? 0) >= 3 ? 'malo' : (f.mp_grietas ?? 0) >= 1 ? 'neutro'"
                             f" : f.{me}_ancla_ok === 'si' ? 'bueno' : 'neutro'"),
            }}
        ver = {'type': 'set', 'expr': {f'{me}_version': f"f.{me}_version === 'sin_ancla' ? 'sin_ancla' : (anc('{me}') ?? 'sin_ancla')"}}
        mus = {'type': 'set', 'expr': {'mp_musica': 'f.mp_final'}}
        tail = b.seq([ver] + ([] if ind else [{'type': 'sync', 'pos': end_pos}]) + [resol, mus], tail)
    if chapter == 3:
        tail = save if ind else b.add({'type': 'sync', 'pos': end_pos, 'next': save})

    entry = tail
    for sc in reversed(scenes):
        entry = b.scene(sc, entry, None)
        # Final bueno: tras la conjunta «Volver a por alguien», una grieta salta al neutro
        if key == 'b' and sc['meta']['num'] == '3' and sc['meta']['track'] == 'shared':
            first_neutral = sid_of(me, 3, 'n', ind)
            jump = b.seq([{'type': 'set', 'set': {'mp_final': 'neutro', 'mp_musica': 'neutro'}},
                          {'type': 'goto', 'scene': first_neutral, 'node': 'scene_3', 'next': None}], None)
            entry = b.add({'type': 'cond', 'cases': [{'if': "f['mp_epfinalc3b_j01_grieta'] === true", 'next': jump}],
                           'else': entry if ind else b.add({'type': 'sync', 'pos': sc['meta']['line'] - 1, 'next': entry})})
    # comienzo
    start = []
    dft = defaults(me, ind)
    if chapter == 1:
        start.append({'type': 'state', 'op': 'init', **slot, 'defaults': dft})
    elif chapter in (2,) :
        start.append({'type': 'state', 'op': 'load', **slot, 'defaults': dft})
    else:
        start.append({'type': 'state', 'op': 'load', **slot, 'defaults': {**dft, 'mp_final': {'b': 'bueno', 'n': 'neutro', 'm': 'malo'}[key]}})
    if chapter > 1:
        txt = ('No hay partida guardada del capítulo anterior: se empieza con los valores iniciales. Para que tus decisiones cuenten, juega los tres capítulos seguidos.'
               if ind else
               'No hay partida guardada del capítulo anterior: se empieza con los valores iniciales. Para que vuestras decisiones cuenten, jugad los tres capítulos seguidos.')
        notice = b.seq([{'type': 'narration', 'character': None, 'text': txt}], None)
        start.append({'type': 'cond', 'cases': [{'if': 'f._nosave === true', 'next': '@notice'}]})
    if not ind:
        start.append({'type': 'sync', 'pos': 0})
    first = b.seq(start, entry)
    if chapter > 1:
        for n in b.nodes.values():
            if n.get('type') == 'cond' and n['cases'] and n['cases'][0]['next'] == '@notice':
                n['cases'][0]['next'] = notice
                b.nodes[notice]['next'] = n['next']
                n['else'] = n['next']
    # Se generan de atrás hacia delante: al revés quedan en el orden del guion (la entrada, la primera)
    nodes = list(reversed(list(b.nodes.values())))
    nodes.sort(key=lambda n: n['id'] != first)
    title = f'Episodio final · Capítulo {chapter}' + ('' if chapter < 3 else f' · {meta["title"]}')
    sc = {'id': sid, 'title': title, 'background': None, 'nodes': nodes}
    if not ind:
        sc['multiFile'] = f'c{chapter}{"" if chapter < 3 else key}'
    fix_backgrounds(sc, chapter if chapter < 3 else f'3{key}', me)
    fix_texts(sc, me, f'c{chapter}' if chapter < 3 else f'c3{key}', b.anchors)
    return sid, sc


# Fondos que el guion no marca bien: (capítulo, yo o None) → [(inicio del texto, fondo)]
# «a|b»: se ve «a» cuando exista el archivo; mientras, «b».
BG_FIX = {
    # Las líneas «ESCENARIO:» del guion mandan; aquí solo lo que el guion cuenta sin escenario propio
    (1, None): [
        ('En la oscuridad se oye', 'pantalla_negra'),     # «Las dos pantallas se funden en negro»
        ('Se oye la pluma', 'pantalla_negra'),
        ('Solo se oye el reloj', 'pantalla_negra'),
    ],
    (2, None): [
        ('En el blanco,', 'blanco'),                      # «Las dos pantallas se funden en blanco»
    ],
    (1, 'ayl'): [
        ('Lydia se va a la sesión clínica', 'parada_bus_dia'),   # «se queda sola en la parada del bus»
        ('Cuando llega, se sube', 'autobus_dia'),
    ],
}


def succ(n):
    out = [n.get('next'), n.get('else')]
    out += [c.get('next') for c in n.get('choices', [])]
    out += [c.get('next') for c in n.get('cases', [])]
    out += list((n.get('branches') or {}).values())
    return [x for x in out if x]


LOGIC = ('cond', 'set', 'state')


def remap(n, f):
    """Copia de un nodo con sus sucesores pasados por f."""
    c = dict(n)
    for k in ('next', 'else'):
        if c.get(k):
            c[k] = f(c[k])
    if c.get('cases'):
        c['cases'] = [{**x, 'next': f(x['next'])} for x in c['cases']]
    if c.get('choices'):
        c['choices'] = [{**x, 'next': f(x['next'])} if x.get('next') else x for x in c['choices']]
    if c.get('branches'):
        c['branches'] = {k: f(v) for k, v in c['branches'].items()}
    return c


def apply_markers(sc):
    """Marcas de «ESCENARIO:»: el fondo pasa al primer nodo con pantalla que viene detrás."""
    nodes = sc['nodes']
    by = {n['id']: n for n in nodes}
    marker = lambda n: '_bgset' in n or '_bgvar' in n

    def heads(nid, seen):
        n = by.get(nid)
        if n is None or nid in seen:
            return []
        seen.add(nid)
        if marker(n):
            return []
        if n['type'] in LOGIC:
            return [h for x in succ(n) for h in heads(x, seen)]
        if n['type'] == 'goto':
            return []
        return [n]

    for n in list(nodes):
        if '_bgset' in n:
            for h in heads(n['else'], set()):
                if 'background' not in h:
                    h['background'] = n['_bgset']
    # Variantes por ancla: copia del primer nodo de la variante con su fondo
    for n in list(nodes):
        if '_bgvar' not in n:
            continue
        cases = []
        for i, (cond, b) in enumerate(n['_bgvar']):
            made = {}

            def clone(nid, depth=0):
                m = by.get(nid)
                if m is None or marker(m) or m['type'] == 'goto' or depth > 6:
                    return nid
                if nid in made:
                    return made[nid]
                if m['type'] in LOGIC:
                    made[nid] = nid    # mientras se copia
                    c = remap(m, lambda x: clone(x, depth + 1))
                elif 'background' in m:
                    return nid
                else:
                    c = dict(m)
                    c['background'] = b
                c['id'] = f'{nid}_v{i}'
                made[nid] = c['id']
                nodes.append(c)
                by[c['id']] = c
                return c['id']
            cases.append({'if': cond, 'next': clone(n['else'])})
        n['cases'] = cases
        del n['_bgvar']
    # Fuera las marcas simples: quien apuntaba a ellas apunta a lo que sigue
    gone = {n['id']: n['else'] for n in nodes if '_bgset' in n}

    def real(x):
        while x in gone:
            x = gone[x]
        return x
    keep = []
    for i, n in enumerate(nodes):
        if n['id'] in gone and i > 0:
            continue
        n.pop('_bgset', None)
        keep.append(remap(n, real) if gone else n)
    sc['nodes'] = keep


def fix_backgrounds(sc, chapter, me):
    apply_markers(sc)
    nodes = sc['nodes']
    by = {n['id']: n for n in nodes}
    rules = BG_FIX.get((chapter, None), []) + BG_FIX.get((chapter, me), [])
    for n in nodes:
        t = n.get('text') or ''
        for pre, bg in rules:
            if (pre.startswith('scene_') and n['id'] == pre) or (not pre.startswith('scene_') and t.startswith(pre)):
                n['background'] = bg
    # Fondo con el que se llega a cada nodo (si llega con varios distintos, '?')
    seen = {}
    work = [(nodes[0]['id'], None)]
    while work:
        nid, bg = work.pop()
        if nid not in by:
            continue
        if nid in seen:
            if seen[nid] == bg or seen[nid] == '?':
                continue
            bg = '?'
        seen[nid] = bg
        n = by[nid]
        out = n['background'] if 'background' in n else bg
        for x in succ(n):
            work.append((x, out))
    # Tras un flashback se vuelve al fondo de antes
    starts = {n['_fb']: seen.get(n['id']) for n in nodes if '_fb' in n}
    for n in nodes:
        if '_fbend' in n:
            before = starts.get(n['_fbend'])
            nxt = by.get(n.get('next'))
            if nxt is not None and 'background' not in nxt and before and before != '?':
                nxt['background'] = before
    for n in nodes:
        n.pop('_fb', None)
        n.pop('_fbend', None)


# Huecos «[`flag`]» del guion: texto según lo que se eligió en el capítulo 2
HUECOS = {
    'sol_carta_texto': {
        'culpa': 'No fue culpa tuya. Nada de esto. Ni siquiera lo que no sé',
        'quiero': 'Te quiero, aunque no te lo haya dicho casi nunca',
        'perdon': 'Perdón por todas las veces que me escondí',
        None: 'Gracias por todo',
    },
    'ayl_carta_foto': {
        'club': 'una foto de las dos en la furgoneta del club',
        'ingrid': 'una foto de su madre en la cocina',
        'ventana': 'una foto de la ventana con lluvia',
        None: 'una foto',
    },
}


def fix_ancla(sc, me, anchors):
    """«{ancla}» → nombre del ancla de la protagonista (nunca se ve entre llaves)."""
    nodes = sc['nodes']
    extra = []
    for n in nodes:
        raw = json.dumps(n, ensure_ascii=False)
        if '{ancla}' not in raw:
            continue
        cases, other = [], None
        for a in anchors + [None]:
            name = a.capitalize() if a else 'su lazo'
            txt = re.sub(r'(^|(?<=[«"(¿¡*])|(?<=[.!?]\s))\{ancla\}', lambda m: m.group(1) + name[0].upper() + name[1:], raw)
            txt = txt.replace('{ancla}', name)
            cp = json.loads(txt)
            cp['id'] = f'{n["id"]}_{a or "x"}'
            extra.append(cp)
            if a:
                cases.append({'if': f"{anc(me)} === '{a}'", 'next': cp['id']})
            else:
                other = cp['id']
        keep = n['id']
        n.clear()
        n.update({'id': keep, 'type': 'cond', 'cases': cases, 'else': other})
    nodes.extend(extra)


# Variantes de una línea según lo elegido antes (correcciones del guion: «solo si…; si no…»).
# (capítulo, protagonista o None) → [(texto que identifica el nodo, condición, [(busca, pon), …])]
# Con la condición se ve el nodo cambiado; si no, el original.
VARIANTS = {
    ('c2', 'sol'): [
        # D3: si en el cap. 1 le pidió a Ethan que fuera su ancla, ya la llamó «rayito de sol» ese día
        ('Hacía años que no me llamabas así.', "f.sol_epfinalc1_d25 === 'B'",
         [('Hacía años que no me llamabas así.', 'Dos veces en un día. Me vas a malacostumbrar.')]),
    ],
    ('c2', None): [
        # D6: «no te separes de mí», a Ethan solo si va con Soledad; si no, a Frey
        ('Ethan, no te separes de mí.', "f.mp_ethan_con !== 'soledad'",
         [('Ethan, no te separes de mí.', 'Frey, no te separes de mí.'), ('sol_af_ethan', 'sol_af_frey')]),
        ('¿Yo? Ni loco. Aquí me quedo.', "f.mp_ethan_con !== 'soledad'", [('"ethan"', '"frey"')]),
    ],
    ('c2', 'ayl'): [
        # D4: Matteo, solo si Ayla le dijo que no a la cara (ayl_crimson = no)
        ('eres la única de Astraea que me ha dicho que no a la cara', "f.ayl_crimson !== 'no'",
         [('eres la única de Astraea que me ha dicho que no a la cara', 'eres de las pocas que me habla sin miedo')]),
        ('Me dijiste mañana.', "f.ayl_epfinalc2_d20 !== 'A'", [('Me dijiste mañana.', 'Me dijiste que esperara.')]),
        # D5: con Xavier de ancla, ya va hacia el Palacio
        ('Esta noche. Lo sé. ¿Dónde?', "f.ayl_compromiso === 'xavier'",
         [('Esta noche. Lo sé. ¿Dónde?', 'Ya estoy en la puerta.')]),
    ],
    ('c3b', 'sol'): [
        # mp_grace_pedida (cap. 2): Grace se quedó arriba y está mucho mejor
        ('Grace está despierta, con el pecho conectado a un cable azul', 'f.mp_grace_pedida',
         [('Grace está despierta, con el pecho conectado a un cable azul y cara de estar muy ofendida por ello.',
           'Grace ya está sentada en la cama, con el pecho conectado a un cable azul, y le pide a todo el que pasa que se lo quite.')]),
    ],
    ('c3b', None): [
        ('Grace sale de la UCI andando, con un bastón que odia.', 'f.mp_grace_pedida',
         [('Grace sale de la UCI andando, con un bastón que odia.', 'Grace sale de la UCI andando al tercer día, sin el bastón que le querían poner.')]),
        # B5: con Ethan de ancla de Ayla, Ethan está en casa
        ('Ethan ha mandado un audio desde el gimnasio', "anc('ayl') === 'ethan'",
         [('Ethan ha mandado un audio desde el gimnasio, con los brazos vendados, gritando que le guarden torrijas.',
           'Ethan llega del gimnasio con el pelo mojado y se deja caer en el sofá.')]),
        # D9: el mensaje habla del dibujo que eligió Soledad
        ('Una con una nariz torcida', "f.sol_primer_dibujo === 'manos'",
         [('Una con una nariz torcida y otra con pecas.', 'Unas manos que no sé dibujar y una cara con pecas.')]),
        ('Una con una nariz torcida', "f.sol_primer_dibujo === 'puerta'",
         [('Una con una nariz torcida y otra con pecas.', 'Una puerta que no cierra y una cara con pecas.')]),
        ('La nariz torcida es lo mejor del dibujo.', "f.sol_primer_dibujo === 'manos'",
         [('La nariz torcida es lo mejor del dibujo. No la toques.', 'Las manos son lo mejor del dibujo. No las toques.')]),
        ('La nariz torcida es lo mejor del dibujo.', "f.sol_primer_dibujo === 'puerta'",
         [('La nariz torcida es lo mejor del dibujo. No la toques.', 'La puerta es lo mejor del dibujo. No la toques.')]),
    ],
    # D8: el mechero de Maven solo si Ayla lo tiene y no se lo dio a Maven
    ('c3b', 'ayl'): [
        ('(La quemas con el mechero de Maven.)', '!(f.ayl_mechero && !f.sol_saca_maven)',
         [('(La quemas con el mechero de Maven.)', '(La quemas con el mechero de la cocina.)')]),
    ],
    ('c3n', 'ayl'): [
        ('(La quemas con el mechero de Maven.)', '!(f.ayl_mechero && !f.sol_saca_maven)',
         [('(La quemas con el mechero de Maven.)', '(La quemas con el mechero de la cocina.)')]),
        # B3: si viene del bueno por grieta, Henrik sí le dio el negativo
        ('Saca el negativo que su padre no le llegó a dar', 'f.mp_salto_bueno_neutro',
         [('Saca el negativo que su padre no le llegó a dar: lo cogió ella del suelo del patio.',
           'Saca el negativo que le dio su padre.')]),
    ],
    ('c3n', 'sol'): [
        # mp_grace_pedida (cap. 2)
        ('Grace está despierta, con el pecho conectado a un cable azul', 'f.mp_grace_pedida',
         [('Grace está despierta, con el pecho conectado a un cable azul y cara de estar muy ofendida por ello.',
           'Grace ya está sentada en la cama, con el pecho conectado a un cable azul, y le pide a todo el que pasa que se lo quite.')]),
    ],
    ('c3n', None): [
        ('Grace se recupera más despacio de lo que dice.', 'f.mp_grace_pedida',
         [('Grace se recupera más despacio de lo que dice.', 'Grace se recupera antes de lo que nadie esperaba: se quedó arriba cuando se lo pidieron.')]),
        # N7: con Luna de ancla, Luna perdió su poder
        ('sigue pudiendo tocar los recuerdos de los demás', "anc('sol') === 'luna'",
         [('Luna sigue pudiendo tocar los recuerdos de los demás; no lo hace nunca.',
           'Luna ya no puede tocar los recuerdos de nadie. No lo echa de menos.')]),
    ],
    ('c3m', 'sol'): [
        # D13: la página que arrancó solo existe con d01 A
        ('En la página siguiente a la que arrancó', "f.sol_epfinalc3m_d01 !== 'A'",
         [('En la página siguiente a la que arrancó', 'En una página en blanco del diario')]),
        # D14: con Luna de ancla, Luna ya no se acuerda de ella
        ('Tu hermana sí. Llama a tu número cada hora.', "anc('sol') === 'luna'",
         [('Tu hermana sí. Llama a tu número cada hora. Nadie lo coge.',
           'Tu hermana no. Pero tu madre ha puesto un plato de más en la mesa.')]),
        ('Ona te dice que tu hermana llama a tu número cada hora.', "anc('sol') === 'luna'",
         [('Ona te dice que tu hermana llama a tu número cada hora.', 'Ona te dice que alguien llama a tu número cada hora.')]),
        # D15
        ('Y quien me ha sujetado de verdad ya no está.', "anc('sol') === 'luna'",
         [('Y quien me ha sujetado de verdad ya no está.', 'Y quien me ha sujetado de verdad ya no sabe quién soy.')]),
        # sin ancla, nadie la sujetó
        ('Y quien me ha sujetado de verdad ya no está.', "anc('sol') === null",
         [('Y quien me ha sujetado de verdad ya no está.', 'Y no he dejado que nadie me sujete.')]),
    ],
    ('c3m', None): [
        # D41: si Ethan es de piedra, Atenea protege a los demás
        ('para proteger a Ethan', "anc('sol') === 'ethan' || anc('ayl') === 'ethan'",
         [('para proteger a Ethan', 'para proteger a los que quedan')]),
        # M5: la palabra que salvó Soledad en la escena 6 (sol_salva_final)
        ('{palabra_salvada}', "f.sol_salva_final === 'olor'", [('{palabra_salvada}', '«croquetas»')]),
        ('{palabra_salvada}', "f.sol_salva_final === 'radio'", [('{palabra_salvada}', '«la radio»')]),
        ('{palabra_salvada}', 'true', [('{palabra_salvada}', '«¡Es la ley!»')]),
    ],
}


def fix_variants(sc, key, me):
    rules = VARIANTS.get((key, None), []) + VARIANTS.get((key, me), [])
    if not rules:
        return
    nodes = sc['nodes']
    used = set()
    for mark, cond, subs in rules:
        hit = False
        for n in list(nodes):
            if n['type'] == 'cond':
                continue
            raw = json.dumps(n, ensure_ascii=False)
            if mark not in raw:
                continue
            hit = True
            alt = raw
            for a, b in subs:
                alt = alt.replace(a, b)
            k = 0
            while f'{n["id"]}_w{k}' in used:
                k += 1
            cp, orig = json.loads(alt), json.loads(raw)
            cp['id'], orig['id'] = f'{n["id"]}_w{k}', f'{n["id"]}_o{k}'
            used.update((cp['id'], orig['id']))
            nodes.extend([cp, orig])
            keep = n['id']
            n.clear()
            n.update({'id': keep, 'type': 'cond', 'cases': [{'if': cond, 'next': cp['id']}], 'else': orig['id']})
        if not hit:
            warn(f'{key}/{me}: variante sin nodo: {mark}')


def fix_texts(sc, me, key=None, anchors=None):
    fix_ancla(sc, me, anchors or ANCHORS[me])
    fix_variants(sc, key, me)
    nodes = sc['nodes']
    by = {n['id']: n for n in nodes}
    # Notas de diseño que se han colado como texto: se saltan
    for n in nodes:
        if (n.get('text') or '').startswith('Desde la escena') and n.get('next'):
            for m in nodes:
                for k in ('next', 'else'):
                    if m.get(k) == n['id']:
                        m[k] = n['next']
                for c in m.get('choices', []) + m.get('cases', []):
                    if c.get('next') == n['id']:
                        c['next'] = n['next']
                for k, v in (m.get('branches') or {}).items():
                    if v == n['id']:
                        m['branches'][k] = n['next']
            if nodes[0] is n:
                continue
            nodes.remove(n)
    # Huecos
    extra = []
    for n in nodes:
        t = n.get('text')
        m = re.search(r'\[`(\w+)`\]', t) if isinstance(t, str) else None
        if not m or m.group(1) not in HUECOS:
            continue
        flag = m.group(1)
        cases, other = [], None
        for val, txt in HUECOS[flag].items():
            cp = {k: v for k, v in n.items() if k != 'id'}
            cp['id'] = f'{n["id"]}_{val or "x"}'
            cp['text'] = t.replace(m.group(0), txt)
            extra.append(cp)
            if val:
                cases.append({'if': f"f.{flag} === '{val}'", 'next': cp['id']})
            else:
                other = cp['id']
        keep = n['id']
        n.clear()
        n.update({'id': keep, 'type': 'cond', 'cases': cases, 'else': other})
    nodes.extend(extra)
    for n in nodes:
        t = n.get('text')
        if not isinstance(t, str):
            continue
        t = re.sub(r'\s*\(`[^`]+`\)', '', t)                # «Luna (`luna/arc1`)» → «Luna»
        t = re.sub(r'\s*`[\w]+/[\w]+`', '', t)
        t = t.replace('El lazo de la escena', 'Su ancla').replace('el lazo de la escena', 'su ancla')
        # Línea entre comillas: el cuadro de diálogo ya es la cita
        if n.get('type') in ('dialogue', 'phone', 'chat') and t.startswith('«') and t.endswith('»') and t.count('«') == 1:
            t = t[1:-1]
        # Cabecera de viñeta que se ha quedado como texto: «Lydia · `fondo` o `fondo`»
        mv = re.match(r'^(.+?) · `([\w]+)`', t) if n.get('type') == 'narration' else None
        if mv:
            b = bg_of(mv.group(2))
            if b:
                n['background'] = b
            t = f'— {mv.group(1)} —'
        n['text'] = t


def build_router(me, ind=False):
    sid = sid_of(me, 3, '', ind)
    nodes = [
        {'id': 'r1', 'type': 'state', 'op': 'load', **({'slot': 'ind'} if ind else {}), 'defaults': defaults(me, ind), 'next': 'r2'},
        {'id': 'r2', 'type': 'cond', 'cases': [
            {'if': "f.mp_final === 'bueno'", 'next': 'rb'},
            {'if': "f.mp_final === 'neutro'", 'next': 'rn'}], 'else': 'rm'},
        {'id': 'rb', 'type': 'goto', 'scene': sid_of(me, 3, 'b', ind), 'next': None},
        {'id': 'rn', 'type': 'goto', 'scene': sid_of(me, 3, 'n', ind), 'next': None},
        {'id': 'rm', 'type': 'goto', 'scene': sid_of(me, 3, 'm', ind), 'next': None},
    ]
    sc = {'id': sid, 'title': 'Episodio final · Capítulo 3', 'background': None, 'nodes': nodes}
    if not ind:
        sc['multiFile'] = 'c3'
    return sid, sc


def check(scene):
    ids = {n['id'] for n in scene['nodes']}
    bad = []
    for n in scene['nodes']:
        refs = [n.get('next'), n.get('else')]
        refs += [c.get('next') for c in n.get('choices', [])]
        refs += [c.get('next') for c in n.get('cases', [])]
        refs += list((n.get('branches') or {}).values())
        for r in refs:
            if r and r not in ids:
                bad.append((n['id'], r))
        if n.get('next') is None and n['type'] not in ('choice', 'cond', 'goto', 'partner') and not n.get('endEpisode'):
            bad.append((n['id'], 'sin siguiente'))
    return bad


COMPUTED = {'mp_rama', 'mp_ethan_con', 'mp_grietas', 'mp_musica', 'mp_final'}


def refs_of(scene):
    """Claves de flags que lee una escena (para saber qué tiene que mandar la otra)."""
    keys = set()
    txt = []
    for n in scene['nodes']:
        for c in n.get('cases', []):
            txt.append(c['if'])
        for k in ('expr',):
            txt.extend((n.get(k) or {}).values())
        for ch in n.get('choices', []):
            if ch.get('disabledIf'):
                txt.append(ch['disabledIf'])
            txt.extend((ch.get('expr') or {}).values())
        if n.get('type') == 'partner':
            keys.add(n['pick'])
        if n.get('characterFlag'):
            keys.add(n['characterFlag'])
    for t in txt:
        keys.update(re.findall(r'f\["(\w+)"\]', t))
        keys.update(re.findall(r'f\.(\w+)', t))
        for p in re.findall(r"anc\('(\w+)'\)", t):
            keys.update({f'{p}_version', f'{p}_compromiso', f'{p}_lazo'})
        for p in re.findall(r"f\[`(\w+)_af_\$\{anc\('\w+'\)\}`\]", t):
            keys.update(f'{p}_af_{a}' for a in ANCHOR_NAMES)
        for p in re.findall(r"f\[`(\w+)_af_\$\{f\.\w+\}`\]", t):
            keys.update(f'{p}_af_{a}' for a in ANCHOR_NAMES)
    return keys


def main():
    out = {}
    for ind in (False, True):
        for me in ('sol', 'ayl'):
            for key in (1, 2, 'b', 'n', 'm'):
                sid, sc = build_chapter(me, key, ind)
                out[sid] = sc
            sid, sc = build_router(me, ind)
            out[sid] = sc
    for sid, sc in out.items():
        bad = check(sc)
        if bad:
            warn(f'{sid}: enlaces rotos {bad[:5]}')
        with open(os.path.join(OUT, sid + '.json'), 'w', encoding='utf-8') as fh:
            json.dump(sc, fh, ensure_ascii=False, separators=(',', ':'))
        print(f'{sid}: {len(sc["nodes"])} nodos')
    # Qué manda cada una en cada fichero: lo suyo que lee la escena de la otra
    sync = {}
    for sid, sc in out.items():
        if sid.startswith('epi_'):
            continue
        m = re.match(r'epf_(c\w+)_(sol|ayla)$', sid)
        f, who = m.group(1), m.group(2)
        reader = 'sol' if who == 'sol' else 'ayl'
        sender = OTHER[reader]
        keys = refs_of(sc)
        # las conjuntas: mi elección la lee la otra al revelar
        for n in sc['nodes']:
            if n.get('joint'):
                keys.add(f'{sender}_{n["joint"]["id"]}')
        lst = sorted(k for k in keys if k.startswith(sender + '_') or (
            k.startswith('mp_') and k not in COMPUTED and not re.search(r'_j\d+_(sol|ayl|grieta)$', k)))
        sync.setdefault(f, {})[sender] = lst
    with open(os.path.join(ROOT, 'src', 'data', 'epfinal_sync.json'), 'w', encoding='utf-8') as fh:
        json.dump(sync, fh, ensure_ascii=False, separators=(',', ':'))
    for f, d in sync.items():
        print('sync', f, {k: len(v) for k, v in d.items()})
    seen = set()
    for w in WARN:
        if w not in seen:
            seen.add(w)
            print('AVISO', w)


if __name__ == '__main__':
    main()
