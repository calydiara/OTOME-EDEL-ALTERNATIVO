"""
Lector de guiones multijugador de EDEL (formato `EpFinal_CapN_Multijugador_Guion.md`).

Convierte el markdown en una lista de elementos (IR) con su visibilidad por
protagonista. La generación de JSON del motor está en build.py.

Uso: python3 -I scripts/epfinal/build.py
"""
import re

PROTS = ('sol', 'ayl')
PNAME = {'sol': 'Soledad', 'ayl': 'Ayla'}
PID = {'sol': 'soledad', 'ayl': 'ayla'}
OTHER = {'sol': 'ayl', 'ayl': 'sol'}

# Nombre en pantalla → id de personaje (sprites / diálogo)
NAME_ID = {
    'ethan': 'ethan', 'luna': 'luna', 'frey': 'frey', 'grace': 'grace', 'ayla': 'ayla',
    'soledad': 'soledad', 'noah': 'noa', 'leo': 'leo', 'ona': 'ona', 'estrella': 'estrella',
    'xavier': 'xavier', 'lydia': 'lydia', 'henrik': 'henrik', 'ingrid': 'ingrid',
    'padre': 'padre', 'madre': 'madre', 'matteo': 'matteo', 'aurora': 'aurora', 'nico': 'nico',
    'maven': 'maven', 'saphire': 'saphire', 'lucas': 'lucas', 'ryan': 'ryan', 'apolo': 'apolo',
    'caleb': 'caleb', 'dani': 'dani', 'clara': 'clara', 'atenea': 'atenea', 'nyx': 'nyx',
    'señora': None, 'chico disfrazado': None,
}
# Id de afinidad (flags <prot>_af_<id>)
AF_ID = dict((k, v) for k, v in NAME_ID.items() if v)
AF_ID['noah'] = 'noah'
SPRITE_DIR_TO_ID = {'noah': 'noa'}


def strip_md(s):
    """Quita negritas/cursivas de markdown de un texto de pantalla."""
    s = s.strip()
    s = re.sub(r'\*\*(.+?)\*\*', r'\1', s)
    s = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'\1', s)
    s = s.replace('*', '')
    return s.strip()


def sprite(tag):
    """'ethan/arc2_happy' → ('ethan', 'arc2', 'happy')."""
    if not tag:
        return None
    m = re.match(r'([\w/]+?)/(arc\d+b?)(?:_(\w+))?$', tag.strip())
    if not m:
        return None
    d, look, expr = m.group(1), m.group(2), m.group(3) or 'neutral'
    cid = SPRITE_DIR_TO_ID.get(d, d)
    return cid, look, expr


class Item(dict):
    def __getattr__(self, k):
        return self.get(k)


def item(kind, **kw):
    it = Item(kind=kind)
    it.update(kw)
    return it


class Parser:
    def __init__(self, text, name):
        self.lines = text.split('\n')
        self.name = name
        self.i = 0
        self.warnings = []
        self.sub_bg = None

    def warn(self, msg, line=None):
        self.warnings.append(f'{self.name}:{(line if line is not None else self.i) + 1}: {msg}')

    # ── utilidades de lectura ─────────────────────────────────────────
    def peek(self, k=0):
        j = self.i + k
        return self.lines[j] if j < len(self.lines) else None

    def blockquote(self):
        """Lee un bloque `> …` contiguo (incluye la línea actual)."""
        out = []
        while self.i < len(self.lines) and self.lines[self.i].startswith('>'):
            out.append(self.lines[self.i][1:].strip())
            self.i += 1
        return out

    # ── documento ─────────────────────────────────────────────────────
    def parse(self):
        """Devuelve la lista de escenas: {meta, items}."""
        scenes = []
        cur = None
        while self.i < len(self.lines):
            ln = self.lines[self.i]
            m = re.match(r'^(#{1,2}) (.*)$', ln)
            if m:
                title = m.group(2).strip()
                sc = self.scene_header(title)
                if sc is not None:
                    self.sub_bg = None
                    cur = sc
                    scenes.append(cur)
                    self.i += 1
                    continue
                if re.match(r'(ACTO|EPÍLOGO)\b', title):
                    scenes.append({'meta': {'kind': 'title', 'title': title, 'line': self.i}, 'items': []})
                    cur = None
                    self.i += 1
                    continue
                if re.match(r'(QUÉ DECIDE|RESOLUCIÓN|FIN DEL CAP|ESTADO|IMÁGENES|PENDIENTES|NOTAS|ESCENAS DE ANCLA|AFINIDAD INICIAL)', title) or m.group(1) == '#':
                    # Secciones de lógica: se tratan a mano en build.py
                    scenes.append({'meta': {'kind': 'section', 'title': title, 'line': self.i}, 'items': []})
                    cur = None
                    self.i += 1
                    continue
                if cur is None:
                    self.i += 1
                    continue
            if cur is None:
                self.i += 1
                continue
            before = self.i
            items = self.body(top=True)
            cur['items'].extend(items)
            if self.i == before:
                s = self.lines[self.i].strip()
                if s.startswith('**⇄'):
                    self.warn('convergencia suelta: ' + s[:80])
                self.i += 1
        return scenes

    def scene_header(self, title):
        title = title.replace('🟠‖🟢', '🟣')   # escena en espejo: cada parte lleva su marca
        m = re.match(r'(?:ESCENA )?([\w.]+) (🟣|🟠|🟢) — (.+)$', title)
        if not m and title.startswith('PRÓLOGO'):
            return {'meta': {'kind': 'scene', 'num': 'P', 'track': 'shared', 'title': title.split('—')[-1].strip(), 'line': self.i}, 'items': []}
        if not m:
            return None
        track = {'🟣': 'shared', '🟠': 'sol', '🟢': 'ayl'}[m.group(2)]
        return {'meta': {'kind': 'scene', 'num': m.group(1), 'track': track, 'title': m.group(3).strip(), 'line': self.i}, 'items': []}

    # ── cuerpo ────────────────────────────────────────────────────────
    def body(self, top=False, case=False):
        """Lee elementos hasta encabezado de escena, convergencia o etiqueta de rama de otro nivel.
        Dentro de una rama (case), un encabezado también la cierra: lo que viene después es de todas."""
        items = []
        while self.i < len(self.lines):
            ln = self.lines[self.i]
            s = ln.strip()
            if re.match(r'^#{1,2} ', ln) or (case and re.match(r'^#{3,4} ', ln)):
                return items
            if s.startswith('**⇄'):
                return items
            if s.startswith('**→'):
                if top:
                    g = item('group', anchor=None, cases=[], line=self.i)
                    items.append(self.read_group(g))
                    items.extend(g.pop('after', []))
                    continue
                return items
            if not s or s == '---' or s.startswith('|') or s.startswith('```'):
                if s.startswith('```'):
                    self.i += 1
                    while self.i < len(self.lines) and not self.lines[self.i].strip().startswith('```'):
                        self.i += 1
                self.i += 1
                continue
            if s.startswith('★'):
                pairs = re.findall(r'`([\w]+)`\s*(?:\(([^)]*)\))?', s)
                items.append(item('cg', ids=[{'id': a, 'note': b} for a, b in pairs], text=strip_md(s), line=self.i))
                self.i += 1
                continue
            m = re.match(r'^#{3,4} (.+)$', s)
            if m:
                h = m.group(1)
                if h.startswith('► DECISIÓN'):
                    items.extend(self.decision(h))
                    continue
                if h.startswith('⇆ DECISIÓN CONJUNTA'):
                    items.extend(self.joint(h))
                    continue
                tr = None
                mk = re.search(r'(🟣|🟠|🟢)', h)
                if mk:
                    tr = {'🟣': 'shared', '🟠': 'sol', '🟢': 'ayl'}[mk.group(1)]
                    h = re.sub(r'\s*·?\s*(🟣|🟠|🟢)\s*(Soledad|Ayla)?', '', h).strip()
                items.append(item('sub', title=h, track=tr, line=self.i))
                for k, b in (self.sub_bg or {}).items():
                    if h.startswith(k + ' ') or h.startswith(k + ' ·') or h.startswith(k + ' —'):
                        items.append(item('bg', all=b, line=self.i))
                self.i += 1
                continue
            if s.startswith('>'):
                items.extend(self.quote())
                continue
            mw = re.match(r'^\*\*(🔷|🔶)\s*(FIN )?(INDIVIDUAL|MULTIJUGADOR)\*\*\s*$', s)
            if mw:
                # Contenido solo de una modalidad: «**🔷 INDIVIDUAL**» … «**🔷 FIN INDIVIDUAL**»
                wrap = None if mw.group(2) else ('ind' if mw.group(3) == 'INDIVIDUAL' else 'multi')
                items.append(item('trackmark', wrap=wrap, line=self.i))
                self.i += 1
                continue
            mt = re.match(r'^\*\*(🟠|🟢|🟣)\s*(Soledad|Ayla|Las dos)?\*\*\s*·?\s*(.*)$', s)
            if mt:
                items.append(item('trackmark', track={'🟣': 'shared', '🟠': 'sol', '🟢': 'ayl'}[mt.group(1)], line=self.i))
                if mt.group(3):
                    items.extend(self.inline_content(mt.group(3), self.i))
                self.i += 1
                continue
            sp = self.speaker(s)
            if sp:
                items.extend(sp)
                continue
            if s.startswith('*') or s.startswith('«') or s.startswith('('):
                items.append(item('narr', text=strip_md(s), line=self.i))
                self.i += 1
                continue
            if s.startswith('**') and ('**Pregunta' in s or '**Contexto' in s or '**Regla' in s or '**Condición' in s):
                self.i += 1
                continue
            self.warn(f'línea sin tratar: {s[:90]}')
            self.i += 1
        return items

    def speaker(self, s):
        """**Nombre** `sprite` (+ línea siguiente) · o en línea: **Nombre** `sprite` — «…»."""
        remote = None
        mr = re.match(r'^(\*\*[^*]+?\*\*)\s*(📞|📱)\s*(.*)$', s)
        if mr:
            remote = 'video' if mr.group(2) == '📱' else 'call'
            s = f'{mr.group(1)} {mr.group(3)}'.strip()
        m = re.match(r'^\*\*([^*]+?)\*\*\s*(`[^`]*`)?\s*(\*\([^)]*\)\*)?\s*(?:·\s*(`[^`]*`))?\s*(\*\([^)]*\)\*)?\s*(?:—\s*(.+))?$', s)
        if not m:
            return None
        name = m.group(1).strip()
        if name.startswith('→') or name.startswith('⇄') or name.endswith(':'):
            return None
        tag = (m.group(2) or m.group(4) or '').strip('`')
        aside = (m.group(3) or m.group(5) or '').strip('*()')
        inline = m.group(6)
        line = self.i
        self.i += 1
        if m.group(4) and '/' not in tag and not remote:
            # Cabecera de viñeta «**Grace** · `fondo`»: lo que sigue es narración en ese escenario
            return [item('vignette', title=name, bg=tag or None, line=line)]
        if inline is None:
            # texto en las líneas siguientes (hasta línea vacía)
            texts = []
            while self.i < len(self.lines) and self.lines[self.i].strip() and not self.lines[self.i].startswith(('>', '**', '#', '|', '---')):
                texts.append(self.lines[self.i].strip())
                self.i += 1
            if not texts and remote:
                self.warn(f'línea {remote} sin texto: {name}', line)
                return []
            if not texts:
                # Encabezado de viñeta («**Ryan y Lucas** · `lotus`»): se trata como título
                return [item('vignette', title=name, bg=tag or None, line=line)]
            text = ' '.join(texts)
        else:
            text = inline
        return [item('dlg', name=name, tag=tag, aside=aside, text=strip_md(text), remote=remote, line=line)]

    # ── bloques citados ───────────────────────────────────────────────
    def escenario(self, s):
        """Línea «**ESCENARIO:** …» → {'all'|'sol'/'ayl'|'variants'|'subs'}, o None si no fija fondo."""
        s = s[len('**ESCENARIO:**'):].strip()
        if s.startswith('varios'):
            return {'all': 'pantalla_negra'}   # cada viñeta trae su fondo; entre ellas, fundido
        gray = bool(re.search(r'en gris|filtro del Sosiego', s))
        def g(b):
            return f'gris:{b}' if gray else b
        if s.startswith('—') or 'sin escenario' in s:
            return {'all': 'blanco' if 'recuerdo' in s else 'pantalla_negra'}
        if '🟠' in s and '🟢' in s:
            a = re.search(r'🟠\s*`([^`]+)`', s)
            b = re.search(r'🟢\s*`([^`]+)`', s)
            # Cada una en su sitio: la otra solo por el móvil (videollamada o mensajes)
            return {'sol': g(a.group(1)), 'ayl': g(b.group(1)),
                    'apart': 'video' if re.search(r'📱|videollamada', s) else 'chat'}
        if 'pantalla partida' in s:
            # Soledad bajo el techo de agua (abajo), Ayla sobre el charco (arriba)
            up = re.search(r'`([^`]+)`\s*\*\(arriba', s)
            dn = re.search(r'`([^`]+)`\s*\*\(abajo', s)
            return {'sol': g(dn.group(1)), 'ayl': g(up.group(1))}
        vs = re.findall(r'variante (\w+)\s*`([^`]+)`', s)
        if vs:
            return {'variants': {k.lower(): g(b) for k, b in vs}}
        subs = re.findall(r'`([^`]+)`\s*\*\((\d+\.\d+)\)\*', s)
        if subs:
            return {'all': g(subs[0][0]), 'subs': {k: g(b) for b, k in subs}}
        m = re.search(r'`([^`]+)`', s)
        if not m:
            self.warn('escenario raro: ' + s[:80])
            return None
        return {'all': g(m.group(1))}

    def quote(self):
        line = self.i
        q = self.blockquote()
        q = [re.sub(r'^(💬|📞|📱|🎞️|🎞)\s*', '', x) for x in q]
        head = q[0]
        out = []
        esc = [x for x in q if x.startswith('**ESCENARIO:**')]
        if esc:
            e = self.escenario(esc[-1])
            if e and e.get('subs'):
                self.sub_bg = e['subs']
            res = [item('note', text=' '.join(q), line=line)]
            if e:
                res.append(item('bg', line=line, **{k: v for k, v in e.items() if k != 'subs'}))
            return res
        if head.startswith('**PENSAMIENTO**'):
            m = re.match(r'\*\*PENSAMIENTO\*\*\s*(?:\((\w+)\))?\s*·\s*(.+?)\s*(`[^`]+`)?\s*$', head)
            if not m:
                self.warn('pensamiento raro', line)
                return out
            who = m.group(1)
            sp = sprite((m.group(3) or '').strip('`'))
            owner = None
            if who:
                owner = 'sol' if who.lower().startswith('sol') else 'ayl'
            elif sp and sp[0] in ('soledad', 'ayla'):
                owner = 'sol' if sp[0] == 'soledad' else 'ayl'
            text = strip_md(m.group(2))
            if text.startswith('(') and text.endswith(')'):
                text = text[1:-1]
            out.append(item('thought', owner=owner, expr=sp[2] if sp else None, text=text, line=line))
            return out
        if head.startswith('**RÉPLICA**'):
            m = re.match(r'\*\*RÉPLICA\*\*\s*`(\w+)`\s*·\s*elige (\w+)(.*)$', head)
            rid, who, rest = m.group(1), m.group(2), m.group(3)
            sp = None
            t = re.search(r'`([^`]+)`', rest)
            if t:
                sp = sprite(t.group(1))
            owner = 'sol' if who.lower().startswith('sol') else 'ayl'
            opts = []
            for ln in q[1:]:
                mo = re.match(r'-\s*\*\*([A-E])\*\*\s*(.+)$', ln)
                if mo:
                    txt = re.sub(r'\s*\*\((original|canon)[^)]*\)\*\s*$', '', mo.group(2)).strip()
                    opts.append({'letter': mo.group(1), 'label': strip_md(txt)})
            out.append(item('reply', id=rid, owner=owner, expr=sp[2] if sp else None, options=opts, line=line))
            return out
        if head.startswith('**MENSAJE**'):
            # Varios mensajes seguidos en el mismo bloque: uno por cabecera
            cur = None
            for ln in q:
                m = re.match(r'\*\*MENSAJE\*\*\s*·\s*\*\*([^*]+)\*\*\s*→\s*(.+?)(?:\s*·\s*(.+))?$', ln)
                if m:
                    cur = {'frm': m.group(1).strip(), 'dest': strip_md(m.group(2)).strip('() '),
                           'body': [m.group(3)] if m.group(3) else []}
                    out.append(cur)
                elif ln.startswith('**MENSAJE**'):
                    self.warn('mensaje raro', line)
                elif cur and ln:
                    cur['body'].append(ln)
            return [item('msg', frm=c['frm'], dest=c['dest'], text=strip_md(' '.join(c['body'])), line=line) for c in out]
        if head.startswith('**LLAMADA**') or head.startswith('**VIDEOLLAMADA**'):
            m = re.match(r'\*\*(?:VIDEO)?LLAMADA\*\*\s*·\s*\*\*([^*]+)\*\*\s*→\s*\*\*([^*]+)\*\*', head)
            if not m:
                self.warn('llamada rara: ' + head[:80], line)
            out.append(item('call', frm=m.group(1) if m else None, to=m.group(2) if m else None,
                            video=head.startswith('**VIDEO'), line=line))
            return out
        if head.startswith('**VOZ'):
            cond_kind = 'rama' if 'RAMA' in head else ('grietas' if 'grietas' in head else 'expr')
            vs = []
            for ln in q[1:]:
                mo = re.match(r'-\s*\*\*(.+?)\*\*\s*\((\w+)\)\s*·\s*(.+?)\s*(`[^`]+`)?\s*$', ln)
                if mo:
                    sp = sprite((mo.group(4) or '').strip('`'))
                    t = strip_md(mo.group(3))
                    if t.startswith('(') and t.endswith(')'):
                        t = t[1:-1]
                    vs.append({'cond': mo.group(1).strip('` '), 'owner': 'sol' if mo.group(2).lower().startswith('sol') else 'ayl', 'text': t, 'expr': sp[2] if sp else None})
            out.append(item('voz', ckind=cond_kind, variants=vs, line=line))
            return out
        if '**FLASHBACK**' in head:
            mem = []
            # los recuerdos pueden venir en un bloque citado aparte
            j = self.i
            while j < len(self.lines) and not self.lines[j].strip():
                j += 1
            if j < len(self.lines) and re.match(r'^>\s*\*\*1\.\*\*', self.lines[j]):
                self.i = j
                q = q + self.blockquote()
            for ln in q[1:]:
                mo = re.match(r'\*\*\d+\.\*\*\s*`([^`]*)`\s*·\s*(.+)$', ln)
                if mo:
                    bg = mo.group(1).strip()
                    bg = None if bg.startswith('—') else bg
                    mem.append({'bg': bg, 'text': strip_md(mo.group(2))})
            out.append(item('flashback', memories=mem, line=line))
            return out
        if head.startswith('**FLAG**'):
            # «> **FLAG** · `x` · `y = z`»: se fija al pasar por aquí
            out.append(item('setflag', text=re.sub(r'^\*\*FLAG\*\*\s*·?\s*', '', head), line=line))
            return out
        if '**SINCRONÍA**' in head:
            out.append(item('sync', text=strip_md(head), line=line))
            return out
        if head.startswith('**CARTA**') or head.startswith('**ENTRADA**'):
            body = [re.sub(r'^\*\*(CARTA|ENTRADA)\*\*\s*·?\s*', '', head)] + q[1:]
            out.append(item('narr', text=strip_md(' '.join(x for x in body if x)), line=line, letter=True))
            return out
        if head.startswith('- '):
            # Viñetas condicionales «> - Con `flag = x`: texto»
            for ln in q:
                mo = re.match(r'-\s*(Con|Sin|En los demás casos|En cualquier caso)\s*(.*?):\s*(.+)$', ln)
                if mo:
                    out.append(item('cvar', when=mo.group(1), cond=mo.group(2), text=strip_md(mo.group(3)), line=line))
            return out
        # Notas de diseño, música, pista… → se tratan a mano
        out.append(item('note', text=' '.join(q), line=line))
        return out

    # ── decisiones ────────────────────────────────────────────────────
    def table(self):
        rows = []
        while self.i < len(self.lines) and not self.lines[self.i].strip().startswith('|'):
            if self.lines[self.i].startswith('#'):
                return rows
            self.i += 1
        while self.i < len(self.lines) and self.lines[self.i].strip().startswith('|'):
            cells = [c.strip() for c in self.lines[self.i].strip().strip('|').split('|')]
            if not set(''.join(cells)) <= set('-: '):
                rows.append(cells)
            self.i += 1
        return rows[1:]  # sin cabecera

    def field(self, key):
        """Busca «**Key:** valor» en las próximas líneas (antes de la tabla)."""
        j = self.i
        out = {}
        while j < len(self.lines) and not self.lines[j].strip().startswith('|'):
            m = re.match(r'^\*\*([^*:]+?)(?: \(([^)]+)\))?:\*\*\s*(.+)$', self.lines[j].strip())
            if m:
                out[(m.group(1), m.group(2))] = m.group(3)
            j += 1
        return out

    def decision(self, h):
        line = self.i
        did = re.search(r'`(\w+)`', h).group(1)
        owner = 'sol' if did.startswith('sol') else 'ayl'
        self.i += 1
        f = self.field('')
        q = strip_md(f.get(('Pregunta en pantalla', None), ''))
        ctx = strip_md(f.get(('Contexto', None), ''))
        rows = self.table()
        opts = []
        for r in rows:
            letter = strip_md(r[0])
            opts.append({'letter': letter, 'label': strip_md(r[1]), 'effect': r[2], 'origin': strip_md(r[3]) if len(r) > 3 else ''})
        it = item('decision', id=did, owner=owner, question=q, context=ctx, options=opts, line=line)
        cond = f.get(('Condición', None))
        if cond:
            # «**Condición:** `expresión`»: la decisión solo sale si se cumple
            it['cond'] = re.search(r'`([^`]+)`', cond).group(1)
        return [it] + self.branches(it)

    def joint(self, h):
        line = self.i
        jid = re.search(r'`(\w+)`', h).group(1)
        self.i += 1
        f = self.field('')
        qs = {}
        for (k, who), v in f.items():
            if k == 'Pregunta en pantalla':
                if who in (None, 'las dos'):
                    qs['sol'] = qs['ayl'] = strip_md(v)
                elif who.lower().startswith('sol'):
                    qs['sol'] = strip_md(v)
                else:
                    qs['ayl'] = strip_md(v)
        rule = strip_md(f.get(('Regla', None), ''))
        rows = self.table()
        opts = {'sol': [], 'ayl': []}
        for r in rows:
            p = 'sol' if strip_md(r[0]).lower().startswith('sol') else 'ayl'
            opts[p].append({'letter': strip_md(r[1]), 'label': strip_md(r[2]), 'effect': r[3], 'origin': strip_md(r[4]) if len(r) > 4 else ''})
        it = item('joint', id=jid, questions=qs, rule=rule, options=opts, line=line)
        return [it] + self.branches(it)

    # ── ramas ─────────────────────────────────────────────────────────
    def branches(self, anchor=None):
        """Lee un grupo de ramas «**→ …**» hasta la convergencia. Devuelve [group] o []."""
        # saltar notas/líneas vacías hasta la primera etiqueta
        pre = []
        j = self.i
        while j < len(self.lines):
            s = self.lines[j].strip()
            if s.startswith('**→'):
                break
            if s.startswith('**⇄') or re.match(r'^#{1,4} ', self.lines[j]) or s.startswith(('**🔷', '**🔶')):
                break
            j += 1
        if j >= len(self.lines) or not self.lines[j].strip().startswith('**→'):
            # sin ramas: puede haber notas en medio que el cuerpo leerá
            return []
        # lo que haya entre la tabla y la primera rama (notas) se lee como cuerpo normal
        pre = self.body()
        group = item('group', anchor=anchor.get('id') if anchor else None, cases=[], line=self.i)
        self.read_group(group)
        return pre + [group] + group.pop('after', [])

    def label_of(self, s):
        m = re.match(r'^\*\*→\s*(.+?)\*\*\s*(.*)$', s)
        return (m.group(1).strip(), m.group(2).strip()) if m else (None, None)

    def read_group(self, group, parent_kinds=()):
        """Lee casos hasta «⇄» o hasta un encabezado. Anida subgrupos de otro tipo."""
        first_kind = None
        while self.i < len(self.lines):
            s = self.lines[self.i].strip()
            if s.startswith('**⇄'):
                group['converge'] = strip_md(s)
                # «**⇄** *(sigue la rama)*»: se vuelve a la rama de fuera, no al tronco
                group['resume'] = bool(parent_kinds) and 'sigue la rama' in s
                self.i += 1
                return group
            if re.match(r'^#{1,4} ', self.lines[self.i]):
                return self.split_tail(group)
            if not s.startswith('**→'):
                # contenido tras el último caso sin convergencia: se acaba el grupo
                return self.split_tail(group)
            label, rest = self.label_of(s)
            kind = label_kind(label)
            if kind in parent_kinds:
                return self.split_tail(group)
            if any(c['label'] == label for c in group['cases']):
                # la misma etiqueta otra vez: es otro grupo, más adelante en la escena
                return self.split_tail(group)
            if first_kind is None:
                first_kind = kind
            elif kind != first_kind and group['cases']:
                # etiqueta de otro tipo: subgrupo dentro del último caso
                sub = item('group', anchor=group.get('anchor'), cases=[], line=self.i)
                self.read_group(sub, parent_kinds + (first_kind,))
                group['cases'][-1]['items'].append(sub)
                group['cases'][-1]['items'].extend(sub.pop('after', []))
                if sub.pop('resume', False):
                    group['cases'][-1]['items'].extend(self.body(case=True))
                continue
            line = self.i
            self.i += 1
            items = []
            rest = re.sub(r'^\(`mp_grietas \+1`\)\s*', '', rest).strip()
            n_inline = 0
            if rest.startswith('·'):
                items.extend(self.inline_content(rest[1:].strip(), line))
                n_inline = len(items)
            items.extend(self.body(case=True))
            group['cases'].append({'label': label, 'items': items, 'line': line, 'inline': n_inline})
        return self.split_tail(group)

    @staticmethod
    def split_tail(group):
        """Ramas de una línea («**→ Versión X** · …») sin convergencia: si todas las hermanas
        son solo esa línea, lo que va detrás de la última es común, no de esa versión."""
        cases = group['cases']
        if group.get('converge') or not cases:
            return group
        last = cases[-1]
        if not last.get('inline') or len(last['items']) <= last['inline']:
            return group
        if len(cases) == 1:
            # una sola rama («Solo si…»): lo de detrás es suyo, salvo el CG (tiene su propia condición)
            cut = next((i for i, it in enumerate(last['items']) if it['kind'] == 'cg'), None)
            if cut is not None:
                group['after'] = last['items'][cut:]
                last['items'] = last['items'][:cut]
            return group
        if any(not c.get('inline') or len(c['items']) > c['inline'] for c in cases[:-1]):
            return group
        group['after'] = last['items'][last['inline']:]
        last['items'] = last['items'][:last['inline']]
        return group

    def inline_content(self, rest, line):
        """Contenido en la misma línea de la rama: narración y/o «**Nombre** `sprite` — «…»»."""
        out = []
        parts = re.split(r'(\*\*[^*]+\*\*\s*(?:`[^`]*`)?\s*—\s*«[^»]*»)', rest)
        for p in parts:
            p = p.strip()
            if not p:
                continue
            m = re.match(r'^\*\*([^*]+)\*\*\s*(`[^`]*`)?\s*—\s*(«[^»]*»)$', p)
            if m:
                out.append(item('dlg', name=m.group(1).strip(), tag=(m.group(2) or '').strip('`'), aside='', text=strip_md(m.group(3)), line=line))
            else:
                out.append(item('narr', text=strip_md(p), line=line))
        return out


def label_kind(label):
    """Tipo de etiqueta de rama, para saber cuándo empieza un subgrupo."""
    l = label
    if re.match(r'^Si .*(≥|<) ?\d+', l):
        return 'aff'
    if re.match(r'^(Rama|Todas las ramas)', l):
        return 'dec'
    if re.match(r'^(Versión|Variante|(?:Soledad|Ayla) · (?:versión|variante)|Si el ancla|Solo si .* ancla)', l):
        return 'anchor'
    if re.match(r'^(A \+ A|B \+ B|No coinciden|Coinciden|Las dos A|Cualquier otra|Soledad [AB]|Ayla [AB])', l):
        return 'joint'
    if l.startswith('Si ') or l.startswith('`'):
        return 'flag'
    return 'other:' + l
