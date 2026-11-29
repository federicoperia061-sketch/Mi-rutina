// Repertorio de 75 ejercicios (solo máquinas, mancuernas o polea).
// id: no cambiarlo nunca, es la clave con la que se guardan los registros.
// tipo: P = pesado (6-8 reps), A = accesorio (12-15 reps). sub: subgrupo que usa el armado de rutinas.
// [id, nombre, cómo se hace, grupo, tipo, sub]
const RAW = [
  ["press-banca-con-mancuernas","Press plano con mancuernas","Acostado en banco plano, bajás las mancuernas a los costados del pecho y empujás.","pecho","P",""],
  ["press-inclinado-con-mancuernas","Press inclinado con mancuernas","Banco a 30-45°, empujás las mancuernas hacia arriba. Más pecho alto.","pecho","P",""],
  ["press-con-mancuernas-agarre-neutro","Press plano con mancuernas, palmas enfrentadas","Como el press plano, pero con las palmas mirándose entre sí. Cuida más el hombro.","pecho","P",""],
  ["press-de-pecho-en-maquina","Press de pecho en máquina","Sentado, empujás las manijas hacia adelante.","pecho","P",""],
  ["press-inclinado-en-maquina","Press inclinado en máquina","Sentado, empujás hacia arriba y adelante. Más pecho alto.","pecho","P",""],
  ["fondos-asistidos-en-maquina","Fondos asistidos para pecho","En la máquina de fondos con contrapeso, con el torso inclinado hacia adelante.","pecho","P",""],
  ["cruces-en-polea-alta","Cruce de poleas desde arriba","Poleas altas, juntás las manos adelante a la altura de la cadera.","pecho","A",""],
  ["cruces-en-polea-baja","Cruce de poleas desde abajo","Poleas bajas, juntás las manos adelante a la altura del pecho.","pecho","A",""],
  ["peck-deck","Mariposa (peck deck)","Sentado en la máquina, juntás los brazos adelante con los codos apenas flexionados.","pecho","A",""],
  ["aperturas-con-mancuernas","Aperturas con mancuernas","Acostado, abrís los brazos con los codos apenas flexionados y volvés a juntarlos arriba.","pecho","A",""],
  ["jalon-al-pecho-agarre-ancho","Polea al pecho, manos abiertas","Barra larga, manos más anchas que los hombros y palmas hacia adelante. Bajás la barra al pecho.","espalda","P","vert"],
  ["jalon-agarre-neutro","Polea al pecho, palmas enfrentadas","Con el triángulo o las manijas paralelas, bajás hasta el pecho.","espalda","P","vert"],
  ["dominadas-asistidas","Dominadas asistidas","En la máquina con contrapeso, subís hasta pasar el mentón de la barra.","espalda","P","vert"],
  ["remo-en-maquina-con-apoyo","Remo en máquina con apoyo de pecho","Pecho apoyado en el respaldo, tirás de las manijas hacia vos.","espalda","P","horiz"],
  ["remo-con-mancuerna","Remo con mancuerna a un brazo","Rodilla y mano apoyadas en el banco, tirás la mancuerna hacia la cadera.","espalda","P","horiz"],
  ["remo-en-maquina-unilateral","Remo en máquina a un brazo","El remo en máquina, de a un brazo por vez.","espalda","P","horiz"],
  ["remo-t-con-apoyo","Remo T con apoyo de pecho","En la máquina de remo T, pecho apoyado, tirás hacia el abdomen.","espalda","P","horiz"],
  ["remo-en-polea-baja","Remo sentado en polea","Sentado, tirás del triángulo hacia el abdomen.","espalda","A","horiz"],
  ["jalon-unilateral-en-polea","Polea al pecho a un brazo","Con una manija, bajás de a un brazo.","espalda","A","vert"],
  ["pullover-en-polea","Pullover en polea","De pie frente a la polea alta, con soga o barra, bajás los brazos casi rectos hasta los muslos.","espalda","A","iso"],
  ["encogimientos-con-mancuernas","Encogimientos de hombros con mancuernas","Subís los hombros hacia las orejas. Trabaja trapecio.","espalda","A","trap"],
  ["jalon-agarre-supino","Polea al pecho, palmas hacia vos","Manos a la altura de los hombros y palmas mirando hacia vos. Suma bíceps.","espalda","P","vert"],
  ["remo-alto-en-maquina","Remo en máquina con codos abiertos","Remo tirando con los codos hacia afuera, a la altura del pecho. Trabaja espalda alta.","espalda","P","horiz"],
  ["remo-con-mancuernas-en-banco-inclinado","Remo con mancuernas boca abajo en banco inclinado","Pecho apoyado en el banco inclinado, tirás las dos mancuernas.","espalda","P","horiz"],
  ["jalon-brazos-rectos-en-polea","Polea con brazos estirados","De pie frente a la polea alta, bajás la barra hasta los muslos sin doblar los codos.","espalda","A","iso"],
  ["remo-a-una-mano-en-polea-baja","Remo a un brazo en polea baja","Con una manija, tirás de a un brazo hacia la cadera.","espalda","A","horiz"],
  ["extension-en-banco-45","Lumbares en banco a 45°","En el banco inclinado de lumbares, subís el torso hasta quedar en línea con las piernas.","lumbar","A",""],
  ["hiperextension-con-mancuerna","Lumbares con mancuerna","Lo mismo que lumbares en banco, sosteniendo una mancuerna contra el pecho.","lumbar","A",""],
  ["extension-lumbar-en-maquina","Lumbares en máquina","Sentado, empujás el respaldo hacia atrás.","lumbar","A",""],
  ["press-de-hombro-con-mancuernas-sentado","Press de hombros con mancuernas","Sentado con respaldo vertical, empujás las mancuernas por encima de la cabeza.","hombro","P","press"],
  ["press-de-hombro-en-maquina","Press de hombros en máquina","Sentado, empujás las manijas hacia arriba.","hombro","P","press"],
  ["elevaciones-laterales-con-mancuernas","Vuelos laterales con mancuernas","Subís los brazos a los costados hasta la altura de los hombros.","hombro","A","lat"],
  ["elevaciones-laterales-en-polea","Vuelos laterales en polea","De a un brazo, con la polea baja del lado contrario.","hombro","A","lat"],
  ["elevaciones-laterales-en-maquina","Vuelos laterales en máquina","Sentado en la máquina de laterales, subís los brazos a los costados.","hombro","A","lat"],
  ["vuelos-posteriores-en-peck-deck","Pájaros en máquina (mariposa invertida)","Sentado mirando al respaldo de la mariposa, abrís los brazos hacia atrás.","hombro","A","post"],
  ["face-pull","Face pull con soga","Polea alta con soga, tirás hacia la cara abriendo los codos. Hombro posterior.","hombro","A","post"],
  ["curl-alternado","Curl alternado con mancuernas","De pie, un brazo por vez.","biceps","P",""],
  ["curl-inclinado","Curl con mancuernas en banco inclinado","Recostado en el banco inclinado, con los brazos colgando hacia atrás.","biceps","A",""],
  ["curl-martillo","Curl martillo","Palmas enfrentadas, como si sostuvieras un martillo.","biceps","A",""],
  ["curl-en-polea","Curl en polea baja","De pie frente a la polea baja, con barra o soga.","biceps","A",""],
  ["curl-en-maquina-scott","Curl en banco Scott (máquina)","Brazos apoyados en el atril de la máquina.","biceps","A",""],
  ["curl-concentrado","Curl concentrado","Sentado, codo apoyado en el muslo, de a un brazo.","biceps","A",""],
  ["curl-spider","Curl araña","Boca abajo en banco inclinado, con los brazos colgando hacia adelante.","biceps","A",""],
  ["curl-en-polea-alta-ambos-brazos","Curl en polea alta (doble bíceps)","Entre las dos poleas altas, flexionás los brazos hacia la cabeza.","biceps","A",""],
  ["press-frances-con-mancuerna","Press francés con mancuernas","Acostado, bajás las mancuernas hacia la frente doblando solo los codos.","triceps","P",""],
  ["fondos-en-maquina","Fondos en máquina para tríceps","Sentado en la máquina de fondos, empujás hacia abajo con el torso derecho.","triceps","P",""],
  ["extension-sobre-cabeza-en-polea","Tríceps tras nuca en polea","De espaldas a la polea, con soga, estirás los brazos por encima de la cabeza.","triceps","A",""],
  ["jalon-con-cuerda","Tríceps en polea con soga","Polea alta, bajás la soga estirando los codos y abriéndola al final.","triceps","A",""],
  ["extension-sobre-cabeza-con-mancuerna","Tríceps tras nuca con mancuerna","Sentado, una mancuerna con las dos manos detrás de la cabeza.","triceps","A",""],
  ["patada-en-polea","Patada de tríceps en polea","Torso inclinado, estirás el brazo hacia atrás.","triceps","A",""],
  ["press-con-mancuernas-agarre-cerrado","Press cerrado con mancuernas","Press plano con las mancuernas juntas y palmas enfrentadas. Carga el tríceps.","triceps","P",""],
  ["jalon-con-barra-recta-en-polea","Tríceps en polea con barra","Polea alta con barra recta, bajás estirando los codos.","triceps","A",""],
  ["extension-de-triceps-en-maquina","Tríceps en máquina","Sentado, estirás los brazos empujando las manijas.","triceps","A",""],
  ["prensa-45","Prensa 45°","Empujás la plataforma con las piernas.","cuad","P",""],
  ["sentadilla-en-smith","Sentadilla en Smith (multipower)","Sentadilla con la barra guiada.","cuad","P",""],
  ["sentadilla-hack","Sentadilla hack","En la máquina hack, espalda apoyada.","cuad","P",""],
  ["sentadilla-goblet","Sentadilla copa con mancuerna","Sostenés una mancuerna contra el pecho y bajás.","cuad","P",""],
  ["extension-de-cuadriceps","Sillón de cuádriceps","Sentado, estirás las piernas.","cuad","A",""],
  ["peso-muerto-rumano-con-mancuernas","Peso muerto rumano con mancuernas","Piernas casi rectas, bajás las mancuernas llevando la cadera hacia atrás.","isquios","P",""],
  ["curl-femoral-sentado","Camilla de isquios sentado","Sentado, flexionás las rodillas llevando el rodillo hacia abajo.","isquios","A",""],
  ["curl-femoral-acostado","Camilla de isquios acostado","Boca abajo, flexionás las rodillas llevando el rodillo hacia la cola.","isquios","A",""],
  ["curl-femoral-unilateral","Camilla de isquios a una pierna","La camilla, de a una pierna.","isquios","A",""],
  ["hiperextension-de-isquios-en-banco","Isquios en banco de lumbares","En el banco a 45°, subís con la espalda recta empujando con la cadera.","isquios","A",""],
  ["puente-de-gluteo-en-maquina","Hip thrust en máquina","Espalda apoyada, empujás con la cadera hacia arriba.","gluteo","P",""],
  ["zancada-con-mancuernas","Estocadas con mancuernas","Paso largo y bajás la rodilla de atrás hacia el piso.","gluteo","P",""],
  ["patada-de-gluteo-en-polea","Patada de glúteo en polea","Tobillera en la polea baja, llevás la pierna hacia atrás.","gluteo","A",""],
  ["abduccion-en-maquina","Abductores en máquina","Sentado, abrís las piernas.","gluteo","A",""],
  ["aduccion-en-maquina","Aductores en máquina","Sentado, cerrás las piernas.","gluteo","A",""],
  ["gemelos-de-pie-en-maquina","Pantorrillas de pie en máquina","Subís en puntas de pie con las rodillas estiradas.","gemelos","A",""],
  ["gemelos-sentado-en-maquina","Pantorrillas sentado en máquina","Sentado, subís en puntas de pie.","gemelos","A",""],
  ["gemelos-en-prensa","Pantorrillas en prensa","En la prensa, empujás la plataforma solo con las puntas de los pies.","gemelos","A",""],
  ["crunch-en-polea","Abdominal arrodillado en polea","De rodillas frente a la polea alta con soga, enrollás el torso hacia abajo.","abdomen","A",""],
  ["abdominal-en-maquina","Abdominales en máquina","Sentado, enrollás el torso hacia adelante.","abdomen","A",""],
  ["elevacion-de-rodillas-en-paralelas","Elevación de rodillas en paralelas","Apoyado en los antebrazos, subís las rodillas al pecho.","abdomen","A",""],
  ["rotacion-en-polea","Rotación de torso en polea (leñador)","De costado a la polea, girás el torso con los brazos estirados.","abdomen","A",""]
]

export const EX = RAW.map(([id, n, how, g, t, sub]) => ({ id, n, how, g, t, sub }))
export const BY = Object.fromEntries(EX.map(e => [e.id, e]))

export const GL = { pecho: 'Pecho', espalda: 'Espalda', lumbar: 'Lumbar', hombro: 'Hombro', biceps: 'Bíceps', triceps: 'Tríceps', cuad: 'Cuádriceps', isquios: 'Isquios', gluteo: 'Glúteo', gemelos: 'Gemelos', abdomen: 'Abdomen' }

// Rangos y descansos por tipo. restSec es lo que usa el temporizador.
export const RX = { P: { lo: 6, hi: 8, rest: '2-3 min', restSec: 150 }, A: { lo: 12, hi: 15, rest: '60-90 s', restSec: 75 } }

// Estructura fija de la semana: cada hueco es [grupo, tipo (P, A o * = cualquiera), subgrupos permitidos separados por coma].
// "Armar rutina nueva" rota los ejercicios pero respeta estos huecos.
export const TPL = [
  { name: 'Día 1', focus: 'Push', slots: [['pecho', 'P'], ['pecho', 'A'], ['hombro', 'P', 'press'], ['hombro', 'A', 'lat'], ['triceps', 'P'], ['triceps', 'A']] },
  { name: 'Día 2', focus: 'Pull', slots: [['espalda', 'P', 'vert'], ['espalda', 'P', 'horiz'], ['espalda', 'P', 'horiz,vert'], ['espalda', 'A', 'horiz,vert,iso'], ['biceps', '*'], ['biceps', '*'], ['hombro', 'A', 'post']] },
  { name: 'Día 3', focus: 'Pierna liviana + torso', slots: [['cuad', 'A'], ['isquios', 'A'], ['gemelos', 'A'], ['pecho', 'P'], ['hombro', 'A', 'lat'], ['espalda', '*', 'horiz,vert,iso'], ['biceps', '*'], ['triceps', '*']] }
]

// Rutina inicial
export const START = [
  ['press-inclinado-con-mancuernas', 'cruces-en-polea-alta', 'press-de-hombro-con-mancuernas-sentado', 'elevaciones-laterales-en-polea', 'press-frances-con-mancuerna', 'jalon-con-cuerda'],
  ['jalon-al-pecho-agarre-ancho', 'remo-en-maquina-con-apoyo', 'remo-con-mancuerna', 'jalon-brazos-rectos-en-polea', 'curl-inclinado', 'curl-martillo', 'vuelos-posteriores-en-peck-deck'],
  ['extension-de-cuadriceps', 'curl-femoral-sentado', 'gemelos-de-pie-en-maquina', 'press-de-pecho-en-maquina', 'elevaciones-laterales-con-mancuernas', 'remo-en-polea-baja', 'curl-en-polea', 'extension-sobre-cabeza-en-polea']
]
