"""Ruta de Isa (protagonista «ayla») · guion EpEsp_VolverNormalidad_Isa_Guion.md"""
from lib import Scene, n, card, me, th, say, voice, chat, opt

PISO = 'piso_franco_habitacion'
COMI = 'comisaria_interior|comisaria_tarde'   # comisaria_interior cuando se renombre
BANO = 'bano_astraea'                         # si aún no existe, fondo morado
COCHE = 'coche_interior_dia'
CALLE = 'calle_residencial_dia|casa_soledad_exterior_dia'

SARA = {'soledad': 'Sara'}     # Sara, con el cuerpo de Soledad (hasta el cambio del baño)
SOL_VOZ = 'Soledad (voz)'
AYLA_VOZ = 'Ayla (voz)'
AYLA_ESP = 'Ayla (espejo)'

s = Scene('ayla_vn_especial', 'Intentando volver a la normalidad', PISO, 'isa_vn')

# ── ACTO I ── Escena 1 · No es mi cuerpo ────────────────────────────────
s.seg('s1', [
    card('ACTO I · Partida', background=PISO, portrait='default',
         lookChanges={'soledad': 'arc1', 'ayla': 'arc1', 'frey': 'arc1', 'grace': 'arc1'}),
    card('Martes, 08:45 · No es mi cuerpo'),
    n('Isa se despierta con un rizo pelirrojo pegado a la boca. Se lo aparta. Hay demasiados. Del cuello le cuelga una cámara analógica con la que no se ha acostado.'),
    th('Esto ya lo vivimos. Ayer nos despedimos. Se suponía que era el final.', 'sad'),
    n('Se viste con lo más formal que encuentra en la maleta de Ayla y cruza el pasillo hasta la habitación de en medio.'),
], 's11_01')
s.seg('s11', [
    n('Sara está sentada en la cama, con el cuerpo de Soledad y cara de lunes.', activeCharacter='soledad', expression='neutral'),
    me('Dime que tú también.', 'sad', activeCharacter='soledad'),
    say('soledad', 'Yo también.'),
    voice('ayla', AYLA_VOZ, 'Lo del libro policíaco lo dije yo. Que conste.'),
    voice('soledad', SOL_VOZ, 'No, eso lo dijo la máster. Tú dijiste lo del abogado.'),
    voice('ayla', AYLA_VOZ, '¿Y lo de «guárdalo tú, ya que lo encontraste»?'),
    voice('soledad', SOL_VOZ, 'Eso sí fuiste tú. Creo. La transcripción lo tenía mal…'),
    say('soledad', 'Me da igual quién lo dijo. Estoy cansada.', 'sad'),
    n('Las voces se callan. Isa mira a Sara.', activeCharacter='soledad'),
], 'isa_vn_d01', on='soledad', names=SARA)

s.choice('isa_vn_d01', '¿Qué dices de las voces?', [
    opt('A', '«Yo también lo estoy.»', 'd01a_01', normalidad=10, soledad=5),
    opt('B', '«Bueno, a mí me hacía gracia.»', 'd01b_01'),
    opt('C', '«Ayla, ¿seguro que fuiste tú?»', 'd01c_01', normalidad=-5),
], on='soledad')
s.seg('d01a', [say('soledad', 'Ya somos dos.', 'happy')], 's13_01', on='soledad', names=SARA)
s.seg('d01b', [say('soledad', 'A mí también. Al principio.')], 's13_01', on='soledad', names=SARA)
s.seg('d01c', [
    voice('ayla', AYLA_VOZ, '¡Que sí!'),
    say('soledad', 'Isa. Por favor.', 'sad'),
], 's13_01', on='soledad', names=SARA)

s.seg('s13', [
    say('silueta_hombre', 'En una hora vienen a recogeros. Haced la maleta: no volvéis al piso.', speakerName='Jackson'),
    n('Jackson cierra la puerta. En la maleta de Ayla, entre la ropa, está su libro policíaco. Isa lo leyó anoche entero.', activeCharacter='soledad', expression='neutral'),
], 'isa_vn_d02', on='soledad', names=SARA)
s.choice('isa_vn_d02', '¿Qué propones para la declaración?', [
    opt('A', '«Sin abogado. Declaramos normal, con lo que sabemos de verdad, y acabamos antes.»', 'd02a_01', normalidad=10, soledad=5),
    opt('B', '«Hacemos de Ayla y Soledad. Nadie lo va a notar.»', 'd02b_01', normalidad=-5),
    opt('C', '«Llamamos a un abogado y que hable él.»', 'd02c_01'),
], on='soledad')
s.seg('d02a', [
    say('soledad', 'Vale. Decimos la verdad, y que sea la nuestra.'),
    me('Trato.', 'happy', activeCharacter='soledad'),
], 's2_01', on='soledad', names=SARA)
s.seg('d02b', [say('soledad', 'Yo ya no sé hacer de Soledad. Ni quiero.', 'sad')], 's2_01', on='soledad', names=SARA)
s.seg('d02c', [say('soledad', '¿Y qué le contamos al abogado? ¿Que somos otras?')], 's2_01', on='soledad', names=SARA)

# ── Escena 2 · La declaración (con Frey) ────────────────────────────────
s.seg('s2', [
    card('10:00 · La declaración', background=COMI),
    n('La separan de Sara. A ella le toca la otra sala: mesa, dos sillas, grabadora encendida. Y enfrente, el inspector Frey Solaris.', activeCharacter='frey', expression='neutral'),
    n('Isa lo nota antes de pensarlo: el cuerpo de Ayla se acuerda del beso, y se le acelera el pulso. Es como un doble uno en un dado: aquí no va a poder mentir.'),
    say('frey', '¿Nombre?'),
    me('Isa. O sea, no. O sea, sí. Isa.', 'sad'),
    say('frey', 'Estás nerviosa. Ayer no lo estabas tanto.'),
], 'isa_vn_d03', on='frey')
s.choice('isa_vn_d03', 'Frey te mira como mira a Ayla.', [
    opt('A', '«Te lo digo con cariño: yo no soy a quien besaste.»', 'd03a_01', normalidad=10, ayla=5, frey=5),
    opt('B', '«Es que me distraes mucho.»', 'd03b_01', normalidad=-5),
    opt('C', 'Mirar la grabadora y no contestar.', 'd03c_01'),
], on='frey')
s.seg('d03a', [
    n('Frey no lo entiende del todo, pero asiente despacio, como si lo hubiera visto venir.'),
    say('frey', 'Entonces te pregunto a ti.'),
], 's23_01', on='frey')
s.seg('d03b', [
    say('frey', 'A lo mejor necesitabas un beso para calmarte.', 'happy'),
    voice('ayla', AYLA_VOZ, 'Eso me lo dijo a mí. Es mío.'),
], 's23_01', on='frey')
s.seg('d03c', [say('frey', 'La grabadora no contesta por ti.')], 's23_01', on='frey')

s.seg('s23', [say('frey', '¿Por qué estabais allí?', 'neutral')], 'isa_vn_d04', on='frey')
s.choice('isa_vn_d04', 'No puedes mentir. ¿Cuánta verdad dices?', [
    opt('A', '«Porque era nuestra partida. Y dejó de ser un juego.»', 'd04a_01', normalidad=10, ayla=5),
    opt('B', '«Porque nos invitaron.»', 'd04b_01'),
    opt('C', '«Porque me gustaba estar allí. Y no sé si quiero irme.»', 'd04c_01', normalidad=-5),
], on='frey')
s.seg('d04a', [
    me('Muchas veces, cuando Sara o yo estábamos mal, la partida seguía. Y pusimos mucho esfuerzo. A veces nos sentimos jugadas.', 'sad'),
], 's24_01', on='frey')
s.seg('d04b', [
    n('Se le escapa igual, porque no puede callarse:'),
    me('…Por una amiga. Bueno. Por una partida.', 'sad'),
], 's24_01', on='frey')
s.seg('d04c', [say('frey', 'Eso también es verdad. Pero no es toda.')], 's24_01', on='frey')

s.seg('s24', [say('frey', 'Última. ¿Cómo lograsteis salir?')], 'isa_vn_d05', on='frey')
s.choice('isa_vn_d05', '¿Cómo lograsteis salir?', [
    opt('A', '«Decidí pasar página. En septiembre.»', 'd05a_01', normalidad=15),
    opt('B', '«Grace nos abrió la puerta.»', 'd05b_01'),
    opt('C', '«No he salido. Por eso estoy aquí.»', 'd05b_01', normalidad=-5),
], on='frey')
s.seg('d05a', [say('frey', 'Pues ya está. Puedes retomar tu vida con normalidad.')], 's3_01', on='frey')
s.seg('d05b', [say('frey', 'Puedes retomar tu vida con normalidad. Cuando quieras.')], 's3_01', on='frey')

# ── ACTO II ── Escena 3 · Grace en el hall ──────────────────────────────
s.seg('s3', [
    card('ACTO II · Iniciación'),
    card('11:30 · Grace en el hall', background=COMI),
    say('grace', '¿Cómo ha ido la declaración?'),
    me('Bien. Aunque había cosas que no sabía contestar.', 'sad'),
    say('grace', 'A mí igual. La mayor parte no la recordaba.'),
    n('Sara saca la cajita del abrigo y te la pone en la mano: dásela tú.', activeCharacter='soledad', expression='neutral'),
    n('Dentro está el colgante de Grace, el de la estrella y la «A».', activeCharacter='grace'),
], 'isa_vn_d06', on='grace', names=SARA)
s.choice('isa_vn_d06', 'Sara te da la caja: «Dásela tú».', [
    opt('A', 'Dárselo a Grace con las dos manos.', 'd06a_01', normalidad=5, soledad=5),
    opt('B', 'Abrir la caja primero, para mirarlo otra vez.', 'd06b_01', normalidad=-5),
    opt('C', 'Devolverle la caja a Sara: «Mejor tú».', 'd06c_01'),
], on='grace')
s.seg('d06a', [say('grace', 'Gracias. Es de mucho valor para mí.', 'happy')], 's32_01', on='grace', names=SARA)
s.seg('d06b', [n('La estrella brilla un instante. Otro misterio sin resolver. Isa cierra la caja y se la da.')], 's32_01', on='grace', names=SARA)
s.seg('d06c', [n('Sara se la vuelve a poner en la mano, con firmeza. Isa se la da a Grace.', activeCharacter='soledad')], 's32_01', on='grace', names=SARA)

s.seg('s32', [
    say('grace', 'Suelo tener episodios de amnesia. Cuando algo es traumático, mi cerebro borra fragmentos. Estoy medicada para ello.'),
    n('Sara se ha quedado mirando a Grace, como si fuera a preguntarle algo.', activeCharacter='soledad'),
], 'isa_vn_d07', on='grace', names=SARA)
s.choice('isa_vn_d07', '¿Te quedas a escuchar?', [
    opt('A', 'Quedarte y escuchar.', 'd07a_01', normalidad=5, ayla=5),
    opt('B', '«Bueno, nosotras nos vamos ya.»', 'd07b_01'),
    opt('C', '«¿Y qué prueba ganaste con el colgante?»', 'd07c_01', normalidad=-5),
], on='grace')
s.seg('d07a', [
    say('soledad', '¿Y te ayuda? Olvidar.'),
    say('grace', 'Mi cerebro omite fragmentos. Olvidar también protege.'),
], 'cg1_check', on='grace', names=SARA)
s.check('cg1_check', {'isa_vn_d06': 'A'}, 'cg1_ok_01', 'cg1_ko_01')
s.seg('cg1_ok', [
    n('El hall se queda en silencio un momento. Grace con la caja abierta; Isa, con las manos vacías por fin.', activeCharacter='grace', unlockImage='isa_grace_hall'),
], 's33_01')
s.seg('cg1_ko', [n('No has conseguido la imagen.', activeCharacter='grace', revealImage='cg_bloqueado')], 's33_01')
s.seg('d07b', [
    say('grace', 'Esperad. Una cosa. Olvidar también protege. Por si os sirve.'),
    n('No has conseguido la imagen.', revealImage='cg_bloqueado'),
], 's33_01', on='grace')
s.seg('d07c', [
    say('grace', 'Una competición. Un reconocimiento. Nada más.'),
    th('Otro hilo abierto. Justo lo que no necesitamos.', 'sad'),
    say('grace', 'Lo que sí sé es que olvidar también protege.'),
    n('No has conseguido la imagen.', revealImage='cg_bloqueado'),
], 's33_01', on='grace')

s.seg('s33', [
    me('¿Y si yo quiero olvidar?', 'sad'),
    say('grace', 'Entonces no vuelvas al sitio donde te hiciste daño.'),
    n('Grace se despide con la mano. Sara se pone pálida.', activeCharacter='soledad', expression='sad'),
    say('soledad', 'Isa, necesito el baño.', 'sad'),
], 's4_01', on='grace', names=SARA)

# ── Escena 4 · El reflejo de Ayla ───────────────────────────────────────
s.seg('s4', [
    card('11:45 · El reflejo de Ayla', background=BANO),
    n('Isa se apoya en el lavabo. En el espejo hay una chica pelirroja que no se apoya en nada. Tiene la cámara en las manos, como si acabara de hacer una foto.', activeCharacter='ayla', expression='neutral'),
    say('ayla', 'Siempre he podido entrar en las fotos. No sabía que también se podía salir.', speakerName=AYLA_ESP),
], 'isa_vn_d08', opacity=0.55)
s.choice('isa_vn_d08', 'Ayla te mira desde el espejo.', [
    opt('A', 'Apoyar la mano en el cristal.', 'd08a_01', normalidad=5, ayla=10),
    opt('B', '«Esto es muy raro.»', 'd08b_01'),
    opt('C', 'Mirar hacia la puerta.', 'd08c_01', normalidad=-5, ayla=-5),
], on='ayla')
s.seg('d08a', [n('Ayla pone la suya al otro lado. El cristal está tibio.', activeCharacter='ayla')], 's42_01', opacity=0.55)
s.seg('d08b', [say('ayla', 'Has pasado un año en un mundo con fisuras. Esto es lo menos raro.', speakerName=AYLA_ESP)], 's42_01', opacity=0.55)
s.seg('d08c', [say('ayla', 'Ya vas. Pero antes, hablamos.', speakerName=AYLA_ESP)], 's42_01', opacity=0.55)

s.seg('s42', [say('ayla', 'Tú ya te habías ido antes que hoy, ¿verdad?', speakerName=AYLA_ESP)], 'isa_vn_d09', opacity=0.55)
s.choice('isa_vn_d09', '¿Le cuentas a Ayla por qué te vas?', [
    opt('A', 'Contárselo.', 'd09a_01', normalidad=10, ayla=10),
    opt('B', '«Ya no me apetece. Y ya.»', 'd09b_01', normalidad=5),
    opt('C', '«No me he ido. Solo estoy de pausa.»', 'd09c_01', normalidad=-10),
], on='ayla')
s.seg('d09a', [
    me('Decidí pasar página. Estaba más a gusto cuando jugábamos las tres solas.', 'sad', activeCharacter='ayla'),
    me('Y en la próxima partida entraría otra persona, Siro. Nos da pereza. Y eso también hay que escucharlo.', 'sad', activeCharacter='ayla'),
    say('ayla', '¿Y Claudia?', speakerName=AYLA_ESP),
    me('A veces sentimos que nos juzga. Aunque sepamos que no es así.', activeCharacter='ayla'),
    say('ayla', 'Entonces vete tranquila. No me debes ninguna partida.', speakerName=AYLA_ESP),
], 's43_01', opacity=0.55)
s.seg('d09b', [say('ayla', 'También vale. No hace falta un motivo bonito para irse.', speakerName=AYLA_ESP)], 's43_01', opacity=0.55)
s.seg('d09c', [say('ayla', 'Las pausas, cuanto más largas, más se alejan. Y si vuelves, duele más.', speakerName=AYLA_ESP)], 's43_01', opacity=0.55)

s.seg('s43', [
    n('Un parpadeo, como un glitch.', activeCharacter='ayla', spriteOpacity=0.55),
    n('Isa se mira las manos: son las suyas. Ayla está a su lado, fuera del espejo, con la cámara al cuello.',
      glitch=True, portrait='isa', activeCharacter='ayla', expression='happy'),
    say('ayla', 'Por fin. Tus rizos eran un desastre. Digo, los míos.', 'happy'),
    n('Desde el lavabo de al lado se oye a Sara reírse. Y a Soledad: «Hola».', activeCharacter='ayla'),
], 's5_01')

# ── ACTO III ── Escena 5 · Cobertura ────────────────────────────────────
s.seg('s5', [
    card('ACTO III · Regreso'),
    card('12:15 · Cobertura', background=COCHE),
    n('Frey les abre el coche. Solo ve a Soledad y a Ayla. Sara e Isa se sientan detrás, entre las dos.', activeCharacter='frey', expression='neutral'),
    say('frey', '¿Por qué dejáis hueco en medio?'),
    say('ayla', 'Manías.', 'happy'),
    n('Al recuperar cobertura, el móvil de Sara empieza a vibrar sin parar: su madre, el gimnasio, el portfolio, la agencia. La fecha de la pantalla: 10 de diciembre de 2026.', activeCharacter='sara', expression='neutral'),
    n('Isa lee por encima del hombro de Sara. Es un chat con Claude.', activeCharacter='sara'),
    chat('Sara → Claude · anoche', 'Te tengo cansada con los guiones, ¿no?', chatTheme='soledad'),
    chat('Claude', 'No me cansas tú. Cada chat empiezo de cero: los guiones no se me acumulan.', chatTheme='soledad'),
    chat('Claude', 'Quien se cansa eres tú. Y eso es lo que importa.', chatTheme='soledad'),
    chat('Claude', 'Lo que sí veo es el patrón: límite, recaída con el otome, otro límite. Este episodio puede ser el último eslabón si tú decides que lo sea.', chatTheme='soledad'),
    chat('Sara → Claude', 'Lo decido yo. Este es el último.', chatTheme='soledad'),
    n('Sara levanta la vista del móvil. Y la mira.', activeCharacter='sara'),
], 'isa_vn_d10')
s.choice('isa_vn_d10', 'Sara lee el mensaje de Claude.', [
    opt('A', '«Lo he visto. Que conste.»', 'd10a_01', normalidad=15, soledad=5),
    opt('B', '«¿Seguro? Te conozco.»', 'd10b_01'),
    opt('C', '«Bueno, uno más tampoco pasa nada.»', 'd10c_01', normalidad=-10),
], on='sara')
s.seg('d10a', [say('sara', 'Testigo oficial.', 'happy')], 's52_01')
s.seg('d10b', [say('sara', 'Por eso lo escribo. Para que haya prueba.', 'sad')], 's52_01')
s.seg('d10c', [say('sara', 'Isa. Eso dije en mayo.', 'sad')], 's52_01')
s.seg('s52', [n('Frey aparca delante de la casa de Soledad.', activeCharacter='frey')], 's6_01')

# ── Escena 6 · Esto es fuera ────────────────────────────────────────────
s.seg('s6', [
    card('12:40 · Esto es fuera', background=CALLE),
    n('Soledad y Ayla se quedan en el escalón de la verja. Sara e Isa, en la acera.', activeCharacter='ayla', expression='neutral'),
    say('sara', '¿Y ahora qué?'),
    say('ayla', 'Ahora os vais.'),
    me('¿Así, sin más?', 'sad', activeCharacter='ayla'),
    say('ayla', 'Así. Fuera. Las dos.', 'happy'),
    say('soledad', 'Tenéis vuestra vida esperando en el móvil. Id a contestarla.', 'neutral'),
    n('Soledad señala el bordillo: de su lado, la casa; del vuestro, la calle.', activeCharacter='soledad'),
], 'isa_vn_d11')
s.choice('isa_vn_d11', 'Soledad señala la acera.', [
    opt('A', 'Dar un paso atrás, hacia la calle.', 'd11a_01', normalidad=10, ayla=5, soledad=5),
    opt('B', '«¿Me dejas la cámara? Para el recuerdo.»', 'd11b_01', ayla=5),
    opt('C', 'Subir al escalón con ellas.', 'd11c_01', normalidad=-10),
], on='soledad')
s.seg('d11a', [say('soledad', 'Esto es EDEL. Esto es fuera.')], 'cg2_check')
s.check('cg2_check', {'isa_vn_d10': 'A'}, 'cg2_ok_01', 'cg2_ko_01')
s.seg('cg2_ok', [
    n('Un paso. La acera aguanta. Detrás, la verja; delante, un martes cualquiera.', activeCharacter='soledad', unlockImage='cuatro_puerta_edel_isa'),
], 's63_01')
s.seg('cg2_ko', [n('No has conseguido la imagen.', activeCharacter='soledad', revealImage='cg_bloqueado')], 's63_01')
s.seg('d11b', [
    say('ayla', 'La cámara se queda conmigo. Tú tienes la tuya. Fuera.', 'happy'),
    say('soledad', 'Esto es EDEL. Esto es fuera.'),
    n('No has conseguido la imagen.', activeCharacter='soledad', revealImage='cg_bloqueado'),
], 's63_01')
s.seg('d11c', [
    n('Ayla le pone la mano en el pecho, con cariño, y la devuelve a la acera.', activeCharacter='ayla', expression='neutral'),
    say('ayla', 'No. Tu sitio es ese.'),
    say('soledad', 'Esto es EDEL. Esto es fuera.'),
    n('No has conseguido la imagen.', activeCharacter='soledad', revealImage='cg_bloqueado'),
], 's63_01')

s.seg('s63', [
    say('sara', '¿Y vosotras?', 'sad'),
    say('soledad', 'Nosotras estamos bien aquí. Somos de tinta.', 'happy'),
    say('ayla', 'Y de fotos.', 'happy'),
    say('ayla', 'Isa. La familia se elige. Tú ya tienes la tuya ahí fuera.'),
    n('La verja se cierra con un clic suave.', activeCharacter='sara', expression='neutral'),
    say('sara', '¿Vamos?'),
    me('Vamos.', 'happy', activeCharacter='sara'),
    n('No miran atrás.'),
    card('Normalidad: {{normalidad}} de 105', background='pantalla_negra'),
    card('EDEL alternativo — Fin.\nGracias por jugar. No hay más episodios.', endEpisode=True),
], None)

if __name__ == '__main__':
    import sys
    s.save(sys.argv[1])
