"""Ruta de Sara (protagonista «soledad») · guion EpEsp_VolverNormalidad_Sara_Guion.md"""
from lib import Scene, n, card, me, th, say, voice, chat, opt

PISO = 'piso_franco_habitacion'
COMI = 'comisaria_interior|comisaria_tarde'   # comisaria_interior cuando se renombre
BANO = 'bano_astraea'                         # si aún no existe, fondo morado
COCHE = 'coche_interior_dia'
CALLE = 'calle_residencial_dia|casa_soledad_exterior_dia'

ISA = {'ayla': 'Isa'}          # Isa, con el cuerpo de Ayla (hasta el cambio del baño)
SOL_VOZ = 'Soledad (voz)'
AYLA_VOZ = 'Ayla (voz)'
SOL_ESP = 'Soledad (espejo)'

s = Scene('sol_vn_especial', 'Intentando volver a la normalidad', PISO, 'sar_vn')

# ── ACTO I ── Escena 1 · No es mi cuerpo ────────────────────────────────
s.seg('s1', [
    card('ACTO I · Partida', background=PISO, portrait='default',
         lookChanges={'soledad': 'arc1', 'ayla': 'arc1', 'frey': 'arc1', 'grace': 'arc1'}),
    card('Martes, 08:45 · No es mi cuerpo'),
    n('La luz de invierno entra gris por la persiana del piso franco. Sara abre los ojos y lo primero que nota es el pelo: largo, castaño, ondulado. No es el suyo.'),
    n('Se mira las manos. Tampoco.'),
    th('No. No, no, no. Ayer nos abrazamos y desaparecimos. Se suponía que eso era el final.', 'sad'),
    voice('soledad', SOL_VOZ, 'Buenos días… ¿Sara? ¿Otra vez tú?'),
    me('Eso mismo me pregunto yo.'),
], 's11_01')
s.seg('s11', [
    n('Alguien llama a la puerta con los nudillos. Entra una chica pelirroja, con un jersey verde y cara de no haber dormido nada. Tiene el cuerpo de Ayla y la mirada de Isa.', activeCharacter='ayla', expression='sad'),
    say('ayla', 'Dime que tú también.', 'sad'),
    me('Yo también.'),
    n('Y entonces, dentro de las dos cabezas a la vez, empiezan las voces.'),
    voice('ayla', AYLA_VOZ, 'Lo del libro policíaco lo dije yo. Que conste.'),
    voice('soledad', SOL_VOZ, 'No, eso lo dijo la máster. Tú dijiste lo del abogado.'),
    voice('ayla', AYLA_VOZ, '¿Y lo de «guárdalo tú, ya que lo encontraste»?'),
    voice('soledad', SOL_VOZ, 'Eso sí fuiste tú. Creo. La transcripción lo tenía mal…'),
    th('Llevo semanas así. Revisando quién dijo cada línea. Atribuciones. Rondas de preguntas.', 'sad'),
], 'sar_vn_d01', on='ayla', names=ISA)

s.choice('sar_vn_d01', '¿Qué le contestas a la voz?', [
    opt('A', '«Me da igual quién lo dijo. Estoy cansada.»', 'd01a_01', normalidad=10, soledad=5),
    opt('B', '«Espera, que lo apunto y lo confirmamos.»', 'd01b_01', normalidad=-5),
    opt('C', '«Luego lo miramos, ¿vale?»', 'd01c_01'),
], on='ayla')
s.seg('d01a', [
    n('Las voces se callan de golpe.'),
    voice('soledad', SOL_VOZ, '…Vale. Perdona.'),
    me('No es culpa tuya. Es que ya no puedo más con esto.', 'sad'),
], 's13_01', on='ayla', names=ISA)
s.seg('d01b', [
    say('ayla', 'Sara. Son las nueve menos cuarto y estás haciendo inventario de diálogos.'),
    me('…Ya. Lo sé.', 'sad'),
], 's13_01', on='ayla', names=ISA)
s.seg('d01c', [
    n('Las voces bajan el volumen, pero no se van del todo.'),
], 's13_01', on='ayla', names=ISA)

s.seg('s13', [
    say('silueta_hombre', 'En una hora vienen a recogeros. Haced la maleta: no volvéis al piso.', speakerName='Jackson'),
    n('Jackson cierra la puerta. Isa se sienta en el borde de la cama.', activeCharacter='ayla', expression='neutral'),
    say('ayla', 'He leído el libro policíaco de Ayla. Dice que es mejor no llamar a un abogado. Declaramos normal, con lo que sabemos, y acabamos antes.'),
    me('Con lo que sabemos…'),
    say('ayla', 'Lo que sabemos de verdad. No lo que saben ellas.'),
], 'sar_vn_d02', on='ayla', names=ISA)

s.choice('sar_vn_d02', '¿Cómo declaráis?', [
    opt('A', '«Vale. Decimos la verdad, y que sea la nuestra.»', 'd02a_01', normalidad=10, ayla=5),
    opt('B', '«Hacemos de Soledad y Ayla. Es más fácil.»', 'd02b_01', normalidad=-5),
    opt('C', '«Espero que no nos pongamos nerviosas.»', 'd02b_01'),
], on='ayla')
s.seg('d02a', [say('ayla', 'Trato.', 'happy')], 's14_01', on='ayla', names=ISA)
s.seg('d02b', [say('ayla', 'Eso va a ser difícil.')], 's14_01', on='ayla', names=ISA)
s.seg('s14', [
    n('Hacen la maleta. Sara deja en la mesa de la cocina una bolsa de galletas para Jackson.'),
    n('En el bolsillo del abrigo de Soledad hay una cajita: el colgante de Grace, con la estrella y la «A».'),
], 's2_01')

# ── Escena 2 · La declaración ───────────────────────────────────────────
s.seg('s2', [
    card('10:00 · La declaración', background=COMI),
    n('Las separan en dos salas. Mesa, dos sillas, una grabadora con la luz roja encendida. A Isa le toca el inspector Frey Solaris. A Sara, la policía García.'),
    say('silueta_mujer', 'Buenos días. Esto se graba. Conteste con calma. ¿Nombre?'),
    n('Abre la boca para decir «Soledad Ramírez». Sale otra cosa.'),
    me('Sara.'),
    say('silueta_mujer', 'Aquí pone Soledad Ramírez.'),
    me('Ya. Es complicado.', 'sad'),
    n('La sensación es nítida, como un dado que cae en doble nueve: si quisiera, podría mentir y nadie lo notaría. Soledad siempre ha tenido ese control.'),
    say('silueta_mujer', '¿Quién eligió el lugar de la fiesta?'),
], 'sar_vn_d03', on='silueta_mujer', names={'silueta_mujer': 'Policía García'})

GARCIA = {'silueta_mujer': 'Policía García'}
s.choice('sar_vn_d03', '¿Mientes?', [
    opt('A', '«Claudia. La máster. Era una partida.»', 'd03a_01', normalidad=10),
    opt('B', '«No lo sé. Nos invitaron.»', 'd03b_01'),
    opt('C', '«Lo elegimos todas. Era buena idea.»', 'd03b_01', normalidad=-5),
], on='silueta_mujer')
s.seg('d03a', [
    say('silueta_mujer', '¿Una partida?'),
    me('De rol. Con mis amigas. Empezó en noviembre de 2025 y se suponía que iba a ser ocio.'),
], 's23_01', on='silueta_mujer', names=GARCIA)
s.seg('d03b', [
    n('García anota algo. La luz roja sigue encendida. Sara siente que la respuesta no era suya.'),
], 's23_01', on='silueta_mujer', names=GARCIA)

s.seg('s23', [
    say('silueta_mujer', '¿Notó algo extraño antes del apagón? Un olor. Una sustancia.'),
], 'sar_vn_d04', on='silueta_mujer', names=GARCIA)
s.choice('sar_vn_d04', '¿Notaste algo raro?', [
    opt('A', '«Ansiedad. Y darle vueltas a la historia mucho después de acabar.»', 'd04a_01', normalidad=10, soledad=5),
    opt('B', '«Un olor putrefacto. Algo verde.»', 'd04b_01'),
    opt('C', '«Nada. Todo era normal.»', 'd04c_01', normalidad=-5),
], on='silueta_mujer')
s.seg('d04a', [
    me('Y el cuerpo. Después de una partida intensa me entraban náuseas. A veces vomitaba. Yo misma lo relacioné con los nervios.', 'sad'),
    say('silueta_mujer', '¿Incluso cuando no pasaba nada en la historia?'),
    me('Incluso entonces.', 'sad'),
], 's24_01', on='silueta_mujer', names=GARCIA)
s.seg('d04b', [
    say('silueta_mujer', 'Eso ya nos lo dijo su compañera. Le preguntaba por usted.'),
], 's24_01', on='silueta_mujer', names=GARCIA)
s.seg('d04c', [
    voice('soledad', SOL_VOZ, 'Eso no es verdad, Sara.'),
], 's24_01', on='silueta_mujer', names=GARCIA)

s.seg('s24', [
    say('silueta_mujer', '¿Se acercaron a los cuerpos?'),
    me('Demasiado. A los personajes, quiero decir. Y al grupo.'),
    say('silueta_mujer', 'Última. ¿Cómo lograron salir?'),
], 'sar_vn_d05', on='silueta_mujer', names=GARCIA)
s.choice('sar_vn_d05', '¿Cómo lograsteis salir?', [
    opt('A', '«Todavía estoy saliendo. Me puse un límite el 7 de septiembre.»', 'd05a_01', normalidad=15),
    opt('B', '«Alguien nos abrió la puerta.»', 's25_01'),
    opt('C', '«Ya he salido. No pienso en ello.»', 'd05c_01', normalidad=-10),
], on='silueta_mujer')
s.seg('d05a', [me('Y recaí. Con el otome, sobre todo. Por eso estoy aquí.', 'sad')], 's25_01', on='silueta_mujer')
s.seg('d05c', [voice('soledad', SOL_VOZ, 'Si hubieras salido, no estarías en mi cuerpo.')], 's25_01', on='silueta_mujer')

s.seg('s25', [
    n('García apaga la grabadora.'),
    say('silueta_mujer', 'Gracias por la información. Ya puede retomar su vida con normalidad.'),
    th('«Con normalidad.» Como si fuera tan fácil.'),
], 's3_01', on='silueta_mujer', names=GARCIA)

# ── ACTO II ── Escena 3 · Grace en el hall ──────────────────────────────
s.seg('s3', [
    card('ACTO II · Iniciación'),
    card('11:30 · Grace en el hall', background=COMI),
    n('En el hall están las tres: Grace, y dos chicas que llevan cuerpos que no son suyos. Grace no nota nada.'),
    say('grace', '¿Cómo ha ido la declaración?'),
    say('ayla', 'Bien. Aunque había cosas que no sabía contestar.', 'sad'),
    say('grace', 'A mí igual. La mayor parte no la recordaba.'),
    n('Sara saca la cajita del abrigo y se la da a Isa con un gesto: dásela tú.', activeCharacter='ayla'),
    n('Isa le devuelve el colgante. Grace lo aprieta en la mano, aliviada.'),
    say('grace', 'A veces mi cerebro borra fragmentos de las experiencias traumáticas. Tengo episodios de amnesia.'),
], 'sar_vn_d06', on='grace', names=ISA)
s.choice('sar_vn_d06', '¿Qué le preguntas a Grace?', [
    opt('A', '«¿Y te ayuda? Olvidar.»', 'd06a_01', normalidad=5),
    opt('B', '«¿Qué tipo de prueba ganaste con el colgante?»', 'd06b_01', normalidad=-5),
    opt('C', '«Me alegro de que lo hayas recuperado.»', 'd06c_01'),
], on='grace')
s.seg('d06a', [
    say('grace', 'Mi cerebro omite fragmentos. Olvidar también protege.'),
    say('ayla', '¿Y si yo quiero olvidar?', 'sad'),
    say('grace', 'Entonces no vuelvas al sitio donde te hiciste daño.'),
], 's33_01', on='grace', names=ISA)
s.seg('d06b', [
    say('grace', 'Una competición. Un reconocimiento. Nada más.'),
    th('Otro hilo abierto. Justo lo que no necesito.', 'sad'),
], 's33_01', on='grace', names=ISA)
s.seg('d06c', [
    say('grace', 'Gracias. Es de mucho valor para mí.', 'happy'),
], 's33_01', on='grace', names=ISA)
s.seg('s33', [
    n('Grace se despide con la mano. Sara siente un mareo, el mismo de después de las partidas.', activeCharacter='ayla'),
    me('Isa, necesito el baño.', 'sad', activeCharacter='ayla'),
], 's4_01', names=ISA)

# ── Escena 4 · El cambio de gemelas ─────────────────────────────────────
s.seg('s4', [
    card('11:45 · El cambio de gemelas', background=BANO),
    n('Agua fría en la cara. Sara levanta la vista hacia el espejo.'),
    n('Su reflejo tiene el pelo de Soledad. Pero no se está mojando la cara: la está mirando.', activeCharacter='soledad', expression='neutral'),
    me('Oye… ¿eres tú?', 'sad', activeCharacter='soledad'),
    say('soledad', 'Siempre he sido tu sombra. Bueno: tú la mía. Ya no lo tengo claro.', speakerName=SOL_ESP),
], 'sar_vn_d07', opacity=0.55)
s.choice('sar_vn_d07', 'El reflejo no te imita.', [
    opt('A', 'Apoyar la mano en el cristal.', 'd07a_01', normalidad=5, soledad=10),
    opt('B', 'Cerrar los ojos y contar hasta diez.', 'd07b_01'),
    opt('C', 'Apartar la vista y salir del baño.', 'd07c_01', normalidad=-5, soledad=-5),
], on='soledad')
s.seg('d07a', [n('Soledad pone la suya al otro lado. El cristal está tibio.', activeCharacter='soledad')], 's42_01', opacity=0.55)
s.seg('d07b', [n('Al abrir los ojos, Soledad sigue ahí. Con paciencia.', activeCharacter='soledad')], 's42_01', opacity=0.55)
s.seg('d07c', [
    n('La puerta no se abre. Sara vuelve al espejo.', activeCharacter='soledad'),
    say('soledad', 'No pasa nada. Pero de aquí no se sale huyendo.', speakerName=SOL_ESP),
], 's42_01', opacity=0.55)

s.seg('s42', [
    say('soledad', 'Cuando Luna vino, le pedí que fuera ella a ver a Ryan. Que se pusiera en mi sitio. ¿Te acuerdas?', speakerName=SOL_ESP),
    me('Lo escribí yo. Claro que me acuerdo.', activeCharacter='soledad'),
    say('soledad', 'Pues ahora te toca a ti.', speakerName=SOL_ESP),
], 'sar_vn_d08', opacity=0.55)
s.choice('sar_vn_d08', '¿A quién le toca esta historia?', [
    opt('A', '«Tú eres la persona indicada para vivir esta historia. Yo no.»', 'd08a_01', normalidad=15, soledad=15),
    opt('B', '«Déjame un poco más. Solo un poco.»', 'd08b_01', normalidad=-10),
    opt('C', '«No sé si sabré vivir sin ella.»', 'd08c_01', soledad=5),
], on='soledad')
s.seg('d08a', [
    me('Tú eres la persona indicada para vivir esta historia. Yo no.', 'sad', activeCharacter='soledad'),
], 'cg1_check', opacity=0.55)
s.check('cg1_check', {'sar_vn_d07': 'A'}, 'cg1_ok_01', 'cg1_ko_01')
s.seg('cg1_ok', [
    n('Las dos manos, una a cada lado del cristal. Por primera vez en mucho tiempo, Sara no sabe cuál de las dos es el reflejo, y no le importa.',
      activeCharacter='soledad', unlockImage='sara_soledad_espejo'),
], 'd08a2_01', opacity=0.55)
s.seg('cg1_ko', [
    n('No has conseguido la imagen.', activeCharacter='soledad', revealImage='cg_bloqueado'),
], 'd08a2_01', opacity=0.55)
s.seg('d08a2', [say('soledad', 'Pues dame mi cuerpo, anda.', 'happy', speakerName=SOL_ESP)], 's43_01', opacity=0.55)
s.seg('d08b', [
    say('soledad', '«Un poco más» fue mayo. Y el 19 de julio. Y el 2 de agosto.', speakerName=SOL_ESP),
    me('…Ya.', 'sad', activeCharacter='soledad'),
    n('No has conseguido la imagen.', activeCharacter='soledad', revealImage='cg_bloqueado'),
], 's43_01', opacity=0.55)
s.seg('d08c', [
    say('soledad', 'Sabías vivir antes de mí. Vas a saber después.', speakerName=SOL_ESP),
    n('No has conseguido la imagen.', activeCharacter='soledad', revealImage='cg_bloqueado'),
], 's43_01', opacity=0.55)

s.seg('s43', [
    say('soledad', 'Antes de cambiarnos. Hay algo que no me has contado.', speakerName=SOL_ESP),
], 'sar_vn_d09', opacity=0.55)
s.choice('sar_vn_d09', '¿Le cuentas lo de Claudia?', [
    opt('A', '«Te lo cuento todo.»', 'd09a_01', normalidad=10, soledad=10),
    opt('B', '«Solo un poco. Es mi amiga.»', 'd09b_01', normalidad=5),
    opt('C', '«No. Eso no es de aquí.»', 'd09c_01', normalidad=-5, soledad=-5),
], on='soledad')
s.seg('d09a', [
    me('Cuando Isa o yo estábamos mal, la partida seguía. Cuando la que estaba mal era Claudia, se paraba.', 'sad', activeCharacter='soledad'),
    me('Pusimos mucho esfuerzo. Y a veces nos sentimos jugadas.', 'sad', activeCharacter='soledad'),
    say('soledad', '¿Y ella lo sabe?', speakerName=SOL_ESP),
    me('A veces siento que nos juzga. Aunque sé que no es así. Y ahora quiere meter a Siro en la próxima partida, y a Isa y a mí nos da pereza.', activeCharacter='soledad'),
    me('Ya no es una prioridad para nosotras. Y cuanto más tiempo pasa, más se aleja. Si volvemos, la herida va a ser más grande.', 'sad', activeCharacter='soledad'),
    say('soledad', 'Entonces no vuelvas para arreglarlo. Las amistades no se arreglan volviendo a EDEL.', speakerName=SOL_ESP),
    me('Eso lo tengo apuntado. Literal.', 'happy', activeCharacter='soledad'),
], 's44_01', opacity=0.55)
s.seg('d09b', [
    me('Las cosas con Claudia no están muy bien. Y no sé si volver a jugar lo arreglaría o lo rompería más.', 'sad', activeCharacter='soledad'),
    say('soledad', 'Ninguna de las dos cosas. EDEL no es el sitio donde se arregla eso.', speakerName=SOL_ESP),
], 's44_01', opacity=0.55)
s.seg('d09c', [
    say('soledad', 'Vale. Pero que no sea de aquí no quiere decir que no pese.', speakerName=SOL_ESP),
], 's44_01', opacity=0.55)

s.seg('s44', [
    n('Sara cierra los ojos. Un parpadeo de pantalla, como un glitch.', activeCharacter='soledad', spriteOpacity=0.55),
    n('Cuando los abre, el pelo que le cae sobre los hombros es el suyo. Soledad está a su lado, fuera del espejo.',
      glitch=True, portrait='sara', activeCharacter='soledad', expression='happy'),
    say('soledad', 'Hola.', 'happy'),
    me('Hola.', 'happy', activeCharacter='soledad'),
    n('Desde el lavabo de al lado se oye a Isa: «¡Ay! ¡Que estoy en mi cuerpo!», y a Ayla: «Y yo en el mío, por fin».', activeCharacter='soledad'),
], 's5_01')

# ── ACTO III ── Escena 5 · Cobertura ────────────────────────────────────
s.seg('s5', [
    card('ACTO III · Regreso'),
    card('12:15 · Cobertura', background=COCHE),
    n('Frey les abre el coche. Solo ve a Soledad y a Ayla. Sara e Isa se sientan detrás, entre las dos.', activeCharacter='frey', expression='neutral'),
    say('frey', '¿Por qué dejáis hueco en medio?'),
    say('ayla', 'Manías.', 'happy'),
    n('En el bolsillo de Sara vibra un móvil. No es el de Soledad. Es el suyo. En la pantalla: 10 de diciembre de 2026.', activeCharacter='isa', expression='neutral'),
    n('Al recuperar cobertura, le llegan de golpe todos los mensajes.', activeCharacter='isa'),
    chat('Mamá', '¿Has salido ya? Avisa.'),
    chat('Recordatorio', 'Gimnasio · 19:00'),
    chat('Recordatorio', 'Portfolio: subir el proyecto nuevo'),
    chat('Recordatorio', 'Agencia: revisar propuesta'),
    th('La vida real, esperándome en la bandeja de entrada. Como los mensajes de Ryan y de Luna después del piso franco.', activeCharacter='isa'),
    chat('Tú → Claude · anoche', 'Te tengo cansada con los guiones, ¿no?'),
    chat('Claude', 'No me cansas tú. Cada chat empiezo de cero: los guiones no se me acumulan.'),
    chat('Claude', 'Quien se cansa eres tú. Y eso es lo que importa.'),
    chat('Claude', 'Lo que sí veo es el patrón: límite, recaída con el otome, otro límite. Este episodio puede ser el último eslabón si tú decides que lo sea.'),
    th('A ver si así, con los episodios finales que me ha ayudado a hacer Claude, consigo olvidarme de EDEL.', 'sad', activeCharacter='isa'),
    n('Isa está leyendo por encima de su hombro.', activeCharacter='isa'),
], 'sar_vn_d10')
s.choice('sar_vn_d10', '¿Qué le contestas a Claude?', [
    opt('A', '«Lo decido yo. Este es el último.»', 'd10a_01', normalidad=15),
    opt('B', '«Bueno… igual hago algún especial más.»', 'd10b_01', normalidad=-10),
    opt('C', 'No contestar todavía.', 'd10c_01'),
], on='isa')
s.seg('d10a', [
    chat('Tú → Claude', 'Lo decido yo. Este es el último.'),
    say('isa', 'Lo he visto. Que conste.', 'happy'),
], 's52_01')
s.seg('d10b', [
    say('isa', 'Sara.'),
    me('Ya. Ya sé.', 'sad', activeCharacter='isa'),
], 's52_01')
s.seg('d10c', [n('Sara bloquea la pantalla. El mensaje se queda ahí, esperando.', activeCharacter='isa')], 's52_01')
s.seg('s52', [n('Frey aparca delante de la casa de Soledad.', activeCharacter='frey')], 's6_01')

# ── Escena 6 · Esto es fuera ────────────────────────────────────────────
s.seg('s6', [
    card('12:40 · Esto es fuera', background=CALLE),
    n('Soledad y Ayla se quedan en el escalón de la verja de la casa. Sara e Isa, en la acera. Entre ellas, el bordillo: una línea gris de nada.', activeCharacter='soledad', expression='neutral'),
    me('¿Y ahora qué?', activeCharacter='ayla'),
    say('ayla', 'Ahora os vais.'),
    say('isa', '¿Así, sin más?', 'sad'),
    say('ayla', 'Así. Fuera. Las dos.', 'happy'),
    say('soledad', 'Tenéis la agencia. El portfolio. El gimnasio. La calma.'),
    say('soledad', 'Y si vuelve el tirón, o te proponen partida, no lo decidas desde la emoción del momento.'),
    me('Primero me acuerdo del límite. Luego miro cómo estoy de verdad. Después también, no solo durante.', 'sad', activeCharacter='soledad'),
    say('soledad', 'Lo tienes.', 'happy'),
    n('Soledad señala el bordillo: de su lado, la casa; del de Sara, la calle.', activeCharacter='soledad', expression='neutral'),
], 'sar_vn_d11')
s.choice('sar_vn_d11', 'Soledad te señala la acera.', [
    opt('A', 'Dar un paso atrás, hacia la calle.', 'd11a_01', normalidad=10, soledad=5, ayla=5),
    opt('B', '«Una última foto. Para el recuerdo.»', 'd11b_01', ayla=5),
    opt('C', 'Subir al escalón con ellas.', 'd11c_01', normalidad=-10),
], on='soledad')
s.seg('d11a', [say('soledad', 'Esto es EDEL. Esto es fuera.')], 'cg2_check')
s.check('cg2_check', {'sar_vn_d10': 'A'}, 'cg2_ok_01', 'cg2_ko_01')
s.seg('cg2_ok', [
    n('Un paso. La acera aguanta. Detrás, la verja; delante, un martes cualquiera.', activeCharacter='soledad', unlockImage='cuatro_puerta_edel'),
], 's63_01')
s.seg('cg2_ko', [n('No has conseguido la imagen.', activeCharacter='soledad', revealImage='cg_bloqueado')], 's63_01')
s.seg('d11b', [
    say('ayla', 'Las fotos las hago yo. Y esta me la quedo. Vosotras, fuera.', 'happy'),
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
    me('¿Y vosotras?', 'sad', activeCharacter='soledad'),
    say('soledad', 'Nosotras estamos bien aquí. Somos de tinta.', 'happy'),
    say('ayla', 'Y de fotos.', 'happy'),
    say('soledad', 'Implicarte en algo que te importaba no fue un error, Sara. El problema era lo que te costaba.'),
    n('La verja se cierra con un clic suave. Sara e Isa se quedan en la acera, en un martes de enero que en realidad es un jueves de diciembre.', activeCharacter='isa', expression='neutral'),
    say('isa', '¿Vamos?'),
    me('Vamos.', 'happy', activeCharacter='isa'),
    n('No miran atrás.'),
    card('Normalidad: {{normalidad}} de 115', background='pantalla_negra'),
    card('EDEL alternativo — Fin.\nGracias por jugar. No hay más episodios.', endEpisode=True),
], None)

if __name__ == '__main__':
    import sys
    s.save(sys.argv[1])
