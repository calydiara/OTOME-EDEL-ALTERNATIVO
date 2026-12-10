"""
Mini-DSL para escribir las escenas del especial «Intentando volver a la normalidad».

Cada `seg(prefijo, items, then)` crea nodos con ids <prefijo>_01, _02… enlazados en
orden; el último apunta a `then`. Las decisiones llevan como id el de la decisión
(sar_vn_d01…), que es lo que usa el multijugador para emparejar las dos rutas.
"""
import json
from pathlib import Path


def n(text, **kw):
    """Narración (cursiva entre paréntesis)."""
    return {'type': 'narration', 'character': None, 'text': text, **kw}


def card(text, **kw):
    """Tarjeta de título (hora · lugar, acto…): sin paréntesis ni cursiva."""
    return {'type': 'narration', 'character': None, 'plain': True, 'text': text, **kw}


def me(text, e='neutral', **kw):
    """Voz de la protagonista (sin nombre)."""
    return {'type': 'dialogue', 'character': None, 'text': text, 'protagonistExpression': e, **kw}


def th(text, e='neutral', **kw):
    """Pensamiento de la protagonista."""
    return {'type': 'thought', 'character': None, 'text': text, 'protagonistExpression': e, **kw}


def say(char, text, e='neutral', **kw):
    """Diálogo de un personaje en pantalla (su sprite, con esa emoción)."""
    return {'type': 'dialogue', 'character': char, 'expression': e, 'text': text, **kw}


def voice(char, name, text, **kw):
    """Voz sin cuerpo (Soledad o Ayla dentro de la cabeza, o en el espejo sin sprite propio)."""
    return {'type': 'dialogue', 'character': char, 'speakerName': name, 'text': text, '_voice': True, **kw}


def chat(name, text, **kw):
    """Mensaje en el móvil."""
    return {'type': 'chat', 'character': None, 'speakerName': name, 'text': text, **kw}


def opt(letter, label, nxt, **inc):
    """Opción de una decisión. inc: normalidad=10, soledad=5… (afinidad del especial)."""
    return {'letter': letter, 'label': label, 'next': nxt, 'inc': inc}


class Scene:
    def __init__(self, sid, title, background, prefix):
        self.sid, self.title, self.background, self.prefix = sid, title, background, prefix
        self.nodes = []
        self.ids = set()

    def _push(self, node):
        if node['id'] in self.ids:
            raise ValueError(f'id repetido: {node["id"]}')
        self.ids.add(node['id'])
        self.nodes.append(node)

    def seg(self, label, items, then, on=None, names=None, opacity=None):
        """Nodos en secuencia. on: personaje que se ve mientras habla la protagonista o una voz."""
        names = names or {}
        out = []
        for i, raw in enumerate(items):
            node = {k: v for k, v in raw.items() if not k.startswith('_')}
            node['id'] = raw.get('id') or f'{label}_{i + 1:02d}'
            ch = node.get('character')
            if raw.get('_voice'):
                # La voz no tiene cuerpo: se sigue viendo a quien estaba en pantalla
                if on:
                    node['activeCharacter'] = on
                else:
                    node['hideSprite'] = True
            elif node['type'] in ('narration', 'thought') or (node['type'] == 'dialogue' and ch is None):
                if on and 'activeCharacter' not in node:
                    node['activeCharacter'] = on
            if ch in names and 'speakerName' not in node:
                node['speakerName'] = names[ch]
            if opacity is not None and 'spriteOpacity' not in node:
                node['spriteOpacity'] = opacity
            out.append(node)
        for a, b in zip(out, out[1:]):
            a['next'] = b['id']
        if out:
            out[-1]['next'] = then
        for node in out:
            self._push(node)
        return out[0]['id'] if out else then

    def choice(self, did, question, opts, on=None):
        """Decisión con id = did. Las opciones se barajan en pantalla."""
        choices = []
        for o in opts:
            inc = {}
            for k, v in o['inc'].items():
                if k == 'normalidad':
                    inc['normalidad'] = v
                else:
                    # El lovómetro enseña la mitad de la afinidad interna: se guarda el doble
                    inc[f'af_{k}'] = v * 2
            c = {'label': o['label'], 'set': {did: o['letter']}, 'next': o['next']}
            if inc:
                c['increment'] = inc
            choices.append(c)
        node = {'id': did, 'type': 'choice', 'character': None, 'text': question, 'shuffle': True, 'choices': choices}
        if on:
            node['activeCharacter'] = on
        self._push(node)
        return did

    def check(self, nid, conditions, ok, ko):
        self._push({'id': nid, 'type': 'check', 'character': None, 'conditions': conditions, 'next': ok, 'else': ko})
        return nid

    def save(self, path):
        # Comprobación: todos los «next» existen
        for node in self.nodes:
            targets = [node.get('next'), node.get('else')] + [c['next'] for c in node.get('choices', [])]
            for t in targets:
                if t is not None and t not in self.ids:
                    raise ValueError(f'{self.sid}: {node["id"]} apunta a {t}, que no existe')
        data = {'id': self.sid, 'title': self.title, 'background': self.background, 'resetFlags': True, 'nodes': self.nodes}
        Path(path).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f'{path}: {len(self.nodes)} nodos')
