/* Biblioteca de ejercicios, grupos y entrenos de ejemplo (ES / EN / PT).
   Músculos: claves de MUSCLES (contenido.js), con los grupos de
   free-exercise-db (Unlicense). Las figuras de posición (POSES) solo
   existen para algunos; el resto se muestra con el mapa muscular. */

var CATEGORIAS = [
  { id: "piernas", es: "Piernas y glúteos", en: "Legs & glutes", pt: "Pernas e glúteos" },
  { id: "pecho", es: "Pecho", en: "Chest", pt: "Peito" },
  { id: "espalda", es: "Espalda", en: "Back", pt: "Costas" },
  { id: "hombros", es: "Hombros", en: "Shoulders", pt: "Ombros" },
  { id: "brazos", es: "Brazos", en: "Arms", pt: "Braços" },
  { id: "core", es: "Abdomen y core", en: "Abs & core", pt: "Abdômen e core" },
  { id: "cardio", es: "Cardio y cuerpo completo", en: "Cardio & full body", pt: "Cardio e corpo inteiro" }
];

/* E(id, grupo, nombre, equipo, principales, secundarios, [series, reps, rir],
     opciones {vista, seg, lado}, técnica {es, en, pt}) */
function E(id, cat, name, equip, primary, secondary, def, opt, tech) {
  return {
    id: id, cat: cat, name: name, equip: equip, primary: primary, secondary: secondary,
    sets: def[0], reps: def[1], rir: def[2],
    mapView: (opt && opt.vista) || "front", timed: !!(opt && opt.seg), perSide: !!(opt && opt.lado),
    tech: tech
  };
}
var N = function (es, en, pt) { return { es: es, en: en, pt: pt }; };
var BARRA = N("Barra y discos", "Barbell and plates", "Barra e anilhas");
var MANC = N("Mancuernas", "Dumbbells", "Halteres");
var NADA = N("Sin equipo · colchoneta", "No equipment · mat", "Sem equipamento · colchonete");
var MAQ = N("Máquina", "Machine", "Máquina");
var POLEA = N("Polea", "Cable machine", "Polia");

var EXERCISES = [
  /* ===================== PIERNAS Y GLÚTEOS ===================== */
  E("sentadilla", "piernas", N("Sentadilla con barra", "Barbell squat", "Agachamento com barra"), N("Barra, discos y rack", "Barbell, plates and rack", "Barra, anilhas e rack"),
    ["cuadriceps", "gluteos"], ["aductores", "isquiotibiales", "lumbares", "abdomen"], [4, 8, 2], null, {
      es: ["Barra sobre el trapecio, pies firmes al ancho de los hombros.", "Baja como si te sentaras, con el pecho abierto y la espalda recta.", "Empuja el suelo con todo el pie hasta extender las piernas.", "Rodillas en la misma línea que las puntas de los pies."],
      en: ["Bar on your upper back (traps), feet firm at shoulder width.", "Sit back and down with your chest up and back flat.", "Push the floor away with your whole foot until your legs extend.", "Keep your knees tracking in line with your toes."],
      pt: ["Barra sobre o trapézio, pés firmes na largura dos ombros.", "Desça como se fosse sentar, com o peito aberto e as costas retas.", "Empurre o chão com o pé inteiro até estender as pernas.", "Joelhos na mesma linha das pontas dos pés."] }),
  E("sentadilla-goblet", "piernas", N("Sentadilla goblet", "Goblet squat", "Agachamento goblet"), N("Mancuerna o kettlebell", "Dumbbell or kettlebell", "Halter ou kettlebell"),
    ["cuadriceps", "gluteos"], ["aductores", "abdomen"], [3, 12, 2], null, {
      es: ["Sujeta una mancuerna vertical pegada al pecho, codos hacia abajo.", "Baja entre las rodillas manteniendo el pecho alto.", "Sube empujando con los talones y aprieta los glúteos arriba."],
      en: ["Hold one dumbbell upright against your chest, elbows down.", "Squat down between your knees keeping your chest tall.", "Drive up through your heels and squeeze your glutes at the top."],
      pt: ["Segure um halter na vertical junto ao peito, cotovelos para baixo.", "Desça entre os joelhos mantendo o peito alto.", "Suba empurrando com os calcanhares e contraia os glúteos no alto."] }),
  E("zancadas", "piernas", N("Zancadas con mancuernas", "Dumbbell lunges", "Afundo com halteres"), MANC,
    ["cuadriceps", "gluteos"], ["isquiotibiales", "aductores", "gemelos"], [3, 10, 2], { lado: true }, {
      es: ["De pie, una mancuerna en cada mano, da un paso largo hacia delante.", "Baja hasta que la rodilla de atrás casi toque el suelo.", "Empuja con el pie de delante para volver y cambia de pierna."],
      en: ["Standing with a dumbbell in each hand, take a long step forward.", "Lower until your back knee almost touches the floor.", "Push through your front foot to come back, then switch legs."],
      pt: ["Em pé, um halter em cada mão, dê um passo longo à frente.", "Desça até o joelho de trás quase tocar o chão.", "Empurre com o pé da frente para voltar e troque de perna."] }),
  E("sentadilla-bulgara", "piernas", N("Sentadilla búlgara", "Bulgarian split squat", "Agachamento búlgaro"), N("Banco y mancuernas", "Bench and dumbbells", "Banco e halteres"),
    ["cuadriceps", "gluteos"], ["isquiotibiales", "aductores"], [3, 10, 2], { lado: true }, {
      es: ["Apoya el empeine de atrás en un banco y adelanta el otro pie.", "Baja recto, con el peso en la pierna de delante.", "Sube empujando con el talón de delante sin apoyarte en el banco."],
      en: ["Rest your back foot on a bench and step the other foot forward.", "Lower straight down with your weight on the front leg.", "Push up through the front heel without leaning on the bench."],
      pt: ["Apoie o peito do pé de trás num banco e adiante o outro pé.", "Desça reto, com o peso na perna da frente.", "Suba empurrando com o calcanhar da frente sem se apoiar no banco."] }),
  E("prensa", "piernas", N("Prensa de piernas", "Leg press", "Leg press"), MAQ,
    ["cuadriceps", "gluteos"], ["isquiotibiales", "aductores"], [3, 12, 2], null, {
      es: ["Espalda bien apoyada y pies al ancho de las caderas en la plataforma.", "Baja la plataforma hasta que las rodillas formen unos 90°.", "Empuja sin bloquear del todo las rodillas arriba."],
      en: ["Back flat against the pad, feet hip-width on the platform.", "Lower the platform until your knees are at about 90°.", "Press up without fully locking your knees at the top."],
      pt: ["Costas bem apoiadas e pés na largura do quadril na plataforma.", "Desça a plataforma até os joelhos formarem uns 90°.", "Empurre sem travar totalmente os joelhos no alto."] }),
  E("peso-muerto", "piernas", N("Peso muerto rumano", "Romanian deadlift", "Levantamento terra romeno"), N("Barra o mancuernas", "Barbell or dumbbells", "Barra ou halteres"),
    ["isquiotibiales", "gluteos"], ["lumbares", "trapecio", "antebrazos"], [3, 10, 2], { vista: "back" }, {
      es: ["Rodillas casi rectas, con una flexión mínima y fija.", "Empuja la cadera hacia atrás y desliza la barra pegada a las piernas.", "Baja hasta sentir el estiramiento detrás de los muslos, sin redondear la espalda.", "Sube apretando los glúteos, sin tirar de la zona lumbar."],
      en: ["Knees nearly straight, with a small, fixed bend.", "Push your hips back and slide the bar close to your legs.", "Lower until you feel the stretch behind your thighs, without rounding your back.", "Stand up by squeezing your glutes, not by pulling with your lower back."],
      pt: ["Joelhos quase retos, com uma flexão mínima e fixa.", "Leve o quadril para trás e deslize a barra rente às pernas.", "Desça até sentir o alongamento atrás das coxas, sem arredondar as costas.", "Suba contraindo os glúteos, sem puxar com a lombar."] }),
  E("hip-thrust", "piernas", N("Hip thrust (empuje de cadera)", "Hip thrust", "Elevação de quadril (hip thrust)"), N("Banco y barra", "Bench and barbell", "Banco e barra"),
    ["gluteos"], ["isquiotibiales", "cuadriceps"], [4, 10, 2], { vista: "back" }, {
      es: ["Apoya la parte alta de la espalda en un banco y la barra sobre la cadera.", "Pies firmes, rodillas dobladas a 90° cuando subes.", "Sube la cadera apretando los glúteos y baja controlando."],
      en: ["Rest your upper back on a bench with the bar across your hips.", "Feet planted, knees bent to 90° at the top.", "Drive your hips up squeezing your glutes, then lower with control."],
      pt: ["Apoie a parte alta das costas num banco e a barra sobre o quadril.", "Pés firmes, joelhos dobrados a 90° quando sobe.", "Suba o quadril contraindo os glúteos e desça controlando."] }),
  E("puente-gluteos", "piernas", N("Puente de glúteos", "Glute bridge", "Ponte de glúteos"), NADA,
    ["gluteos"], ["isquiotibiales", "abdomen"], [3, 15, 2], { vista: "back" }, {
      es: ["Túmbate boca arriba con las rodillas dobladas y los pies en el suelo.", "Sube la cadera hasta formar una línea de hombros a rodillas.", "Aprieta los glúteos un segundo arriba y baja despacio."],
      en: ["Lie on your back with knees bent and feet on the floor.", "Lift your hips until shoulders and knees form a line.", "Squeeze your glutes for a second at the top and lower slowly."],
      pt: ["Deite de barriga para cima com os joelhos dobrados e os pés no chão.", "Suba o quadril até formar uma linha dos ombros aos joelhos.", "Contraia os glúteos um segundo no alto e desça devagar."] }),
  E("extension-cuadriceps", "piernas", N("Extensión de cuádriceps", "Leg extension", "Cadeira extensora"), MAQ,
    ["cuadriceps"], [], [3, 12, 1], null, {
      es: ["Siéntate con la espalda apoyada y el rodillo sobre los tobillos.", "Extiende las piernas hasta casi estirarlas del todo.", "Baja despacio sin dejar caer el peso."],
      en: ["Sit with your back against the pad and the roller on your ankles.", "Extend your legs until they are almost straight.", "Lower slowly without letting the weight drop."],
      pt: ["Sente com as costas apoiadas e o rolo sobre os tornozelos.", "Estenda as pernas até quase esticá-las por completo.", "Desça devagar sem deixar o peso cair."] }),
  E("curl-femoral", "piernas", N("Curl femoral", "Leg curl", "Mesa flexora"), MAQ,
    ["isquiotibiales"], ["gemelos"], [3, 12, 1], { vista: "back" }, {
      es: ["Colócate en la máquina con el rodillo justo encima de los talones.", "Dobla las rodillas llevando los talones hacia los glúteos.", "Vuelve despacio sin levantar la cadera."],
      en: ["Set up with the roller just above your heels.", "Bend your knees, bringing your heels toward your glutes.", "Return slowly without lifting your hips."],
      pt: ["Posicione-se com o rolo logo acima dos calcanhares.", "Dobre os joelhos levando os calcanhares em direção aos glúteos.", "Volte devagar sem levantar o quadril."] }),
  E("gemelos", "piernas", N("Elevación de talones", "Calf raise", "Elevação de panturrilha"), N("Escalón y mancuerna (opcional)", "Step and dumbbell (optional)", "Degrau e halter (opcional)"),
    ["gemelos"], [], [3, 15, 1], { vista: "back" }, {
      es: ["Apoya la punta de los pies en un escalón, talones en el aire.", "Sube lo más alto que puedas sobre las puntas.", "Baja despacio hasta sentir el estiramiento."],
      en: ["Stand with the balls of your feet on a step, heels hanging.", "Rise up as high as you can onto your toes.", "Lower slowly until you feel the stretch."],
      pt: ["Apoie a ponta dos pés num degrau, calcanhares no ar.", "Suba o mais alto que puder na ponta dos pés.", "Desça devagar até sentir o alongamento."] }),
  E("abduccion-cadera", "piernas", N("Abducción de cadera con banda", "Banded hip abduction", "Abdução de quadril com elástico"), N("Banda elástica", "Resistance band", "Elástico"),
    ["gluteos"], [], [3, 15, 1], { vista: "back" }, {
      es: ["Banda por encima de las rodillas, sentada o de pie en media sentadilla.", "Abre las rodillas hacia fuera contra la banda.", "Vuelve despacio sin dejar que las rodillas se junten del todo."],
      en: ["Band above your knees, seated or standing in a half squat.", "Push your knees out against the band.", "Return slowly without letting your knees fully meet."],
      pt: ["Elástico acima dos joelhos, sentada ou em pé em meio agachamento.", "Abra os joelhos para fora contra o elástico.", "Volte devagar sem deixar os joelhos se encostarem."] }),

  /* ===================== PECHO ===================== */
  E("press-banca", "pecho", N("Press de banca con mancuernas", "Dumbbell bench press", "Supino com halteres"), N("Mancuernas y banco plano", "Dumbbells and flat bench", "Halteres e banco reto"),
    ["pecho"], ["hombros", "triceps"], [3, 10, 1], null, {
      es: ["Pies firmes en el suelo y omóplatos pegados a la banca.", "Baja las mancuernas a la altura del pecho, con los codos a unos 45°.", "Empuja hacia arriba sin chocar las mancuernas.", "Controla la bajada: dos segundos bajando, uno empujando."],
      en: ["Feet firm on the floor and shoulder blades pinned to the bench.", "Lower the dumbbells to chest height, elbows at about 45°.", "Press up without clashing the dumbbells together.", "Control the way down: two seconds down, one pressing up."],
      pt: ["Pés firmes no chão e escápulas encostadas no banco.", "Desça os halteres até a altura do peito, com os cotovelos a uns 45°.", "Empurre para cima sem bater os halteres.", "Controle a descida: dois segundos descendo, um empurrando."] }),
  E("press-banca-barra", "pecho", N("Press de banca con barra", "Barbell bench press", "Supino reto com barra"), N("Barra, discos y banco", "Barbell, plates and bench", "Barra, anilhas e banco"),
    ["pecho"], ["hombros", "triceps"], [4, 8, 2], null, {
      es: ["Túmbate con los ojos bajo la barra y agárrala algo más ancho que los hombros.", "Baja la barra al centro del pecho con los codos a unos 45°.", "Empuja hacia arriba manteniendo los pies y la espalda firmes."],
      en: ["Lie with your eyes under the bar and grip it slightly wider than your shoulders.", "Lower the bar to mid-chest, elbows at about 45°.", "Press up keeping your feet and back firm."],
      pt: ["Deite com os olhos sob a barra e segure um pouco mais aberto que os ombros.", "Desça a barra ao meio do peito com os cotovelos a uns 45°.", "Empurre para cima mantendo os pés e as costas firmes."] }),
  E("flexiones", "pecho", N("Flexiones", "Push-ups", "Flexões"), NADA,
    ["pecho"], ["triceps", "hombros", "abdomen"], [3, 10, 2], null, {
      es: ["Manos algo más abiertas que los hombros, cuerpo recto de cabeza a talones.", "Baja el pecho hacia el suelo con los codos a unos 45°.", "Empuja hasta estirar los brazos. Si cuesta, apoya las rodillas."],
      en: ["Hands slightly wider than your shoulders, body straight from head to heels.", "Lower your chest toward the floor, elbows at about 45°.", "Push back up until your arms are straight. If it's hard, rest on your knees."],
      pt: ["Mãos um pouco mais abertas que os ombros, corpo reto da cabeça aos calcanhares.", "Desça o peito em direção ao chão com os cotovelos a uns 45°.", "Empurre até esticar os braços. Se for difícil, apoie os joelhos."] }),
  E("aperturas", "pecho", N("Aperturas con mancuernas", "Dumbbell fly", "Crucifixo com halteres"), N("Mancuernas y banco", "Dumbbells and bench", "Halteres e banco"),
    ["pecho"], ["hombros"], [3, 12, 1], null, {
      es: ["Tumbada en el banco, brazos arriba con los codos un poco doblados.", "Abre los brazos en arco hasta sentir el estiramiento del pecho.", "Cierra el arco como si abrazaras un árbol."],
      en: ["Lying on the bench, arms up with elbows slightly bent.", "Open your arms in an arc until you feel your chest stretch.", "Close the arc as if hugging a tree."],
      pt: ["Deitada no banco, braços para cima com os cotovelos levemente dobrados.", "Abra os braços em arco até sentir o peito alongar.", "Feche o arco como se abraçasse uma árvore."] }),

  /* ===================== ESPALDA ===================== */
  E("remo", "espalda", N("Remo con mancuerna a una mano", "One-arm dumbbell row", "Remada unilateral com halter"), N("Mancuerna y banco", "Dumbbell and bench", "Halter e banco"),
    ["espalda"], ["biceps", "hombros", "trapecio"], [3, 12, 2], { vista: "back", lado: true }, {
      es: ["Una rodilla y una mano apoyadas en la banca, espalda plana como una mesa.", "Tira de la mancuerna hacia la cadera, no hacia el pecho.", "Aprieta la espalda un segundo arriba.", "Baja despacio hasta estirar el brazo del todo."],
      en: ["One knee and one hand on the bench, back flat like a table.", "Pull the dumbbell toward your hip, not your chest.", "Squeeze your back for a second at the top.", "Lower slowly until your arm is fully stretched."],
      pt: ["Um joelho e uma mão apoiados no banco, costas retas como uma mesa.", "Puxe o halter em direção ao quadril, não ao peito.", "Contraia as costas por um segundo lá em cima.", "Desça devagar até esticar o braço por completo."] }),
  E("jalon-pecho", "espalda", N("Jalón al pecho", "Lat pulldown", "Puxada frontal"), POLEA,
    ["espalda"], ["biceps", "trapecio"], [3, 12, 2], { vista: "back" }, {
      es: ["Agarra la barra más ancho que los hombros y siéntate con los muslos sujetos.", "Baja la barra hacia la parte alta del pecho sacando el pecho.", "Sube despacio hasta estirar los brazos."],
      en: ["Grip the bar wider than your shoulders and sit with your thighs locked in.", "Pull the bar to your upper chest, lifting your chest to meet it.", "Return slowly until your arms are straight."],
      pt: ["Segure a barra mais aberta que os ombros e sente com as coxas presas.", "Puxe a barra até a parte alta do peito, abrindo o peito.", "Volte devagar até esticar os braços."] }),
  E("dominadas-asistidas", "espalda", N("Dominadas asistidas", "Assisted pull-ups", "Barra fixa assistida"), N("Barra y banda o máquina", "Bar and band or machine", "Barra e elástico ou máquina"),
    ["espalda"], ["biceps", "antebrazos"], [3, 8, 2], { vista: "back" }, {
      es: ["Cuélgate de la barra con ayuda de una banda o de la máquina.", "Sube llevando el pecho hacia la barra y los codos hacia abajo.", "Baja controlando hasta estirar los brazos."],
      en: ["Hang from the bar with help from a band or the machine.", "Pull up, bringing your chest toward the bar and elbows down.", "Lower with control until your arms are straight."],
      pt: ["Pendure-se na barra com ajuda de um elástico ou da máquina.", "Suba levando o peito em direção à barra e os cotovelos para baixo.", "Desça controlando até esticar os braços."] }),
  E("remo-polea", "espalda", N("Remo sentada en polea", "Seated cable row", "Remada sentada na polia"), POLEA,
    ["espalda"], ["biceps", "trapecio", "hombros"], [3, 12, 2], { vista: "back" }, {
      es: ["Sentada, espalda recta y rodillas un poco dobladas.", "Tira del agarre hacia el abdomen juntando los omóplatos.", "Vuelve despacio sin encorvar la espalda."],
      en: ["Seated with a straight back and slightly bent knees.", "Pull the handle to your stomach, squeezing your shoulder blades.", "Return slowly without rounding your back."],
      pt: ["Sentada, costas retas e joelhos levemente dobrados.", "Puxe o pegador em direção ao abdômen juntando as escápulas.", "Volte devagar sem curvar as costas."] }),
  E("hiperextensiones", "espalda", N("Hiperextensiones", "Back extensions", "Hiperextensão lombar"), N("Banco de hiperextensiones o suelo", "Back extension bench or floor", "Banco romano ou chão"),
    ["lumbares"], ["gluteos", "isquiotibiales"], [3, 12, 2], { vista: "back" }, {
      es: ["Apoya la cadera en el banco con los pies sujetos.", "Baja el tronco con la espalda recta.", "Sube hasta quedar en línea recta, sin arquear de más."],
      en: ["Rest your hips on the pad with your feet secured.", "Lower your torso keeping your back straight.", "Rise until your body is in a straight line, without over-arching."],
      pt: ["Apoie o quadril no banco com os pés presos.", "Desça o tronco com as costas retas.", "Suba até ficar em linha reta, sem arquear demais."] }),

  /* ===================== HOMBROS ===================== */
  E("press-militar", "hombros", N("Press de hombros con mancuernas", "Dumbbell shoulder press", "Desenvolvimento com halteres"), MANC,
    ["hombros"], ["triceps", "trapecio"], [3, 10, 2], null, {
      es: ["Sentada o de pie, mancuernas a la altura de los hombros.", "Empuja hacia arriba hasta casi estirar los brazos.", "Baja despacio sin arquear la zona lumbar."],
      en: ["Seated or standing, dumbbells at shoulder height.", "Press up until your arms are almost straight.", "Lower slowly without arching your lower back."],
      pt: ["Sentada ou em pé, halteres na altura dos ombros.", "Empurre para cima até quase esticar os braços.", "Desça devagar sem arquear a lombar."] }),
  E("elevaciones-laterales", "hombros", N("Elevaciones laterales", "Lateral raises", "Elevação lateral"), MANC,
    ["hombros"], ["trapecio"], [3, 15, 1], null, {
      es: ["De pie, mancuernas a los lados y codos un poco doblados.", "Sube los brazos hacia los lados hasta la altura de los hombros.", "Baja despacio, sin balancear el cuerpo."],
      en: ["Standing, dumbbells at your sides with elbows slightly bent.", "Raise your arms out to the sides up to shoulder height.", "Lower slowly without swinging your body."],
      pt: ["Em pé, halteres ao lado do corpo e cotovelos levemente dobrados.", "Suba os braços para os lados até a altura dos ombros.", "Desça devagar, sem balançar o corpo."] }),
  E("face-pull", "hombros", N("Face pull en polea", "Cable face pull", "Face pull na polia"), N("Polea con cuerda", "Cable with rope", "Polia com corda"),
    ["hombros"], ["trapecio", "espalda"], [3, 15, 1], { vista: "back" }, {
      es: ["Polea a la altura de la cara, agarra la cuerda con las dos manos.", "Tira hacia la cara abriendo los codos hacia fuera.", "Junta los omóplatos un segundo y vuelve despacio."],
      en: ["Cable at face height, hold the rope with both hands.", "Pull toward your face, flaring your elbows out.", "Squeeze your shoulder blades for a second and return slowly."],
      pt: ["Polia na altura do rosto, segure a corda com as duas mãos.", "Puxe em direção ao rosto abrindo os cotovelos para fora.", "Junte as escápulas um segundo e volte devagar."] }),

  /* ===================== BRAZOS ===================== */
  E("curl-biceps", "brazos", N("Curl de bíceps con mancuernas", "Dumbbell biceps curl", "Rosca direta com halteres"), MANC,
    ["biceps"], ["antebrazos"], [3, 12, 1], null, {
      es: ["De pie, codos pegados al cuerpo y palmas hacia delante.", "Sube las mancuernas doblando los codos, sin balancearte.", "Baja despacio hasta estirar los brazos."],
      en: ["Standing, elbows tucked at your sides, palms facing forward.", "Curl the dumbbells up by bending your elbows, without swinging.", "Lower slowly until your arms are straight."],
      pt: ["Em pé, cotovelos junto ao corpo e palmas para a frente.", "Suba os halteres dobrando os cotovelos, sem balançar.", "Desça devagar até esticar os braços."] }),
  E("curl-martillo", "brazos", N("Curl martillo", "Hammer curl", "Rosca martelo"), MANC,
    ["biceps", "antebrazos"], [], [3, 12, 1], null, {
      es: ["Mancuernas con las palmas mirándose, como si sujetaras un martillo.", "Sube doblando los codos sin moverlos de su sitio.", "Baja despacio."],
      en: ["Dumbbells with palms facing each other, like holding a hammer.", "Curl up by bending your elbows without moving them forward.", "Lower slowly."],
      pt: ["Halteres com as palmas viradas uma para a outra, como um martelo.", "Suba dobrando os cotovelos sem tirá-los do lugar.", "Desça devagar."] }),
  E("extension-triceps", "brazos", N("Extensión de tríceps en polea", "Cable triceps pushdown", "Tríceps na polia"), POLEA,
    ["triceps"], [], [3, 12, 1], { vista: "back" }, {
      es: ["De pie frente a la polea, codos pegados al cuerpo.", "Empuja el agarre hacia abajo hasta estirar los brazos.", "Vuelve despacio sin despegar los codos."],
      en: ["Standing at the cable, elbows tucked at your sides.", "Push the handle down until your arms are straight.", "Return slowly without letting your elbows drift."],
      pt: ["Em pé de frente para a polia, cotovelos junto ao corpo.", "Empurre o pegador para baixo até esticar os braços.", "Volte devagar sem afastar os cotovelos."] }),
  E("fondos-banco", "brazos", N("Fondos en banco", "Bench dips", "Mergulho no banco"), N("Banco o silla firme", "Bench or sturdy chair", "Banco ou cadeira firme"),
    ["triceps"], ["pecho", "hombros"], [3, 12, 2], { vista: "back" }, {
      es: ["Manos en el borde del banco detrás de ti, piernas estiradas o dobladas.", "Baja doblando los codos hacia atrás hasta unos 90°.", "Empuja hasta estirar los brazos."],
      en: ["Hands on the edge of the bench behind you, legs straight or bent.", "Lower by bending your elbows back to about 90°.", "Press up until your arms are straight."],
      pt: ["Mãos na borda do banco atrás de você, pernas esticadas ou dobradas.", "Desça dobrando os cotovelos para trás até uns 90°.", "Empurre até esticar os braços."] }),

  /* ===================== ABDOMEN Y CORE ===================== */
  E("plancha", "core", N("Plancha", "Plank", "Prancha"), NADA,
    ["abdomen"], ["gluteos", "hombros"], [3, 40, 0], { seg: true }, {
      es: ["Antebrazos en el suelo, codos debajo de los hombros.", "Cuerpo en línea recta de la cabeza a los talones.", "Aprieta abdomen y glúteos todo el tiempo.", "Respira sin dejar caer la cadera."],
      en: ["Forearms on the floor, elbows under your shoulders.", "Body in one straight line from head to heels.", "Brace your abs and glutes the whole time.", "Breathe without letting your hips drop."],
      pt: ["Antebraços no chão, cotovelos embaixo dos ombros.", "Corpo em linha reta da cabeça aos calcanhares.", "Contraia abdômen e glúteos o tempo todo.", "Respire sem deixar o quadril cair."] }),
  E("plancha-lateral", "core", N("Plancha lateral", "Side plank", "Prancha lateral"), NADA,
    ["abdomen"], ["gluteos", "hombros"], [3, 30, 0], { seg: true, lado: true }, {
      es: ["De lado, apoyada en un antebrazo con el codo bajo el hombro.", "Sube la cadera hasta formar una línea recta.", "Aguanta sin dejar caer la cadera y cambia de lado."],
      en: ["On your side, resting on one forearm with the elbow under your shoulder.", "Lift your hips until your body is in a straight line.", "Hold without letting your hips sag, then switch sides."],
      pt: ["De lado, apoiada num antebraço com o cotovelo sob o ombro.", "Suba o quadril até formar uma linha reta.", "Segure sem deixar o quadril cair e troque de lado."] }),
  E("crunch", "core", N("Crunch abdominal", "Crunch", "Abdominal crunch"), NADA,
    ["abdomen"], [], [3, 15, 1], null, {
      es: ["Boca arriba, rodillas dobladas y manos detrás de las orejas.", "Despega los hombros del suelo contrayendo el abdomen.", "Baja despacio sin tirar del cuello."],
      en: ["On your back, knees bent, hands behind your ears.", "Lift your shoulders off the floor by contracting your abs.", "Lower slowly without pulling on your neck."],
      pt: ["De barriga para cima, joelhos dobrados e mãos atrás das orelhas.", "Tire os ombros do chão contraindo o abdômen.", "Desça devagar sem puxar o pescoço."] }),
  E("elevacion-piernas", "core", N("Elevación de piernas tumbada", "Lying leg raise", "Elevação de pernas deitada"), NADA,
    ["abdomen"], [], [3, 12, 1], null, {
      es: ["Boca arriba, manos bajo los glúteos y piernas estiradas.", "Sube las piernas hasta que apunten al techo.", "Bájalas despacio sin que la zona lumbar se despegue del suelo."],
      en: ["On your back, hands under your glutes, legs straight.", "Raise your legs until they point at the ceiling.", "Lower them slowly without your lower back lifting off the floor."],
      pt: ["De barriga para cima, mãos sob os glúteos e pernas esticadas.", "Suba as pernas até apontarem para o teto.", "Desça devagar sem a lombar sair do chão."] }),
  E("escaladores", "core", N("Escaladores", "Mountain climbers", "Escalador"), NADA,
    ["abdomen"], ["hombros", "cuadriceps"], [3, 30, 0], { seg: true }, {
      es: ["En posición de flexión, brazos estirados.", "Lleva una rodilla al pecho y cambia rápido de pierna.", "Mantén la cadera baja y el abdomen firme."],
      en: ["In a push-up position with straight arms.", "Drive one knee to your chest and quickly switch legs.", "Keep your hips low and your abs tight."],
      pt: ["Na posição de flexão, braços esticados.", "Leve um joelho ao peito e troque rápido de perna.", "Mantenha o quadril baixo e o abdômen firme."] }),
  E("bicho-muerto", "core", N("Bicho muerto (dead bug)", "Dead bug", "Dead bug"), NADA,
    ["abdomen"], [], [3, 10, 1], { lado: true }, {
      es: ["Boca arriba, brazos hacia el techo y rodillas dobladas a 90°.", "Estira a la vez un brazo y la pierna contraria sin arquear la espalda.", "Vuelve y repite con el otro lado."],
      en: ["On your back, arms up and knees bent to 90°.", "Extend one arm and the opposite leg at the same time without arching your back.", "Return and repeat on the other side."],
      pt: ["De barriga para cima, braços para o teto e joelhos a 90°.", "Estique ao mesmo tempo um braço e a perna oposta sem arquear as costas.", "Volte e repita do outro lado."] }),

  /* ===================== CARDIO Y CUERPO COMPLETO ===================== */
  E("burpees", "cardio", N("Burpees", "Burpees", "Burpees"), NADA,
    ["cuadriceps", "pecho"], ["hombros", "triceps", "abdomen", "gluteos"], [3, 10, 1], null, {
      es: ["De pie, baja a cuclillas y apoya las manos en el suelo.", "Lleva los pies atrás a posición de flexión y vuelve a recogerlos.", "Ponte de pie y da un pequeño salto con los brazos arriba."],
      en: ["From standing, squat down and place your hands on the floor.", "Jump your feet back to a push-up position, then bring them back in.", "Stand up and do a small jump with your arms overhead."],
      pt: ["Em pé, agache e apoie as mãos no chão.", "Leve os pés para trás até a posição de flexão e volte a recolhê-los.", "Fique de pé e dê um pequeno salto com os braços para cima."] }),
  E("saltos-tijera", "cardio", N("Saltos de tijera", "Jumping jacks", "Polichinelo"), NADA,
    ["gemelos", "hombros"], ["cuadriceps", "gluteos"], [3, 40, 0], { seg: true }, {
      es: ["De pie, pies juntos y brazos a los lados.", "Salta abriendo las piernas y subiendo los brazos por encima de la cabeza.", "Salta de nuevo para volver al inicio, a buen ritmo."],
      en: ["Stand with feet together and arms at your sides.", "Jump your feet apart while raising your arms overhead.", "Jump back to the start, at a steady pace."],
      pt: ["Em pé, pés juntos e braços ao lado do corpo.", "Salte abrindo as pernas e subindo os braços acima da cabeça.", "Salte de novo para voltar ao início, em bom ritmo."] }),
  E("comba", "cardio", N("Saltar la cuerda", "Jump rope", "Pular corda"), N("Cuerda", "Jump rope", "Corda"),
    ["gemelos"], ["hombros", "antebrazos", "cuadriceps"], [3, 60, 0], { seg: true, vista: "back" }, {
      es: ["Codos cerca del cuerpo, gira la cuerda con las muñecas.", "Salta bajito sobre las puntas de los pies.", "Mantén un ritmo que puedas sostener todo el tiempo."],
      en: ["Elbows close to your body, turn the rope with your wrists.", "Jump low on the balls of your feet.", "Keep a pace you can hold for the whole time."],
      pt: ["Cotovelos perto do corpo, gire a corda com os punhos.", "Salte baixinho na ponta dos pés.", "Mantenha um ritmo que consiga sustentar o tempo todo."] }),
  E("kettlebell-swing", "cardio", N("Swing con kettlebell", "Kettlebell swing", "Swing com kettlebell"), N("Kettlebell", "Kettlebell", "Kettlebell"),
    ["gluteos", "isquiotibiales"], ["lumbares", "hombros", "abdomen"], [3, 15, 2], { vista: "back" }, {
      es: ["Pies algo más abiertos que la cadera, kettlebell con las dos manos.", "Lleva la cadera atrás y pasa la pesa entre las piernas.", "Empuja la cadera adelante con fuerza para subirla a la altura del pecho."],
      en: ["Feet slightly wider than your hips, kettlebell in both hands.", "Push your hips back and swing the bell between your legs.", "Snap your hips forward to swing it up to chest height."],
      pt: ["Pés um pouco mais abertos que o quadril, kettlebell com as duas mãos.", "Leve o quadril para trás e passe o peso entre as pernas.", "Empurre o quadril para a frente com força para subi-lo à altura do peito."] }),
  E("sentadilla-salto", "cardio", N("Sentadilla con salto", "Jump squat", "Agachamento com salto"), NADA,
    ["cuadriceps", "gluteos"], ["gemelos", "isquiotibiales"], [3, 10, 1], null, {
      es: ["Baja a sentadilla con el pecho alto.", "Salta hacia arriba con fuerza.", "Aterriza suave, con las rodillas un poco dobladas."],
      en: ["Squat down with your chest tall.", "Jump up explosively.", "Land softly with your knees slightly bent."],
      pt: ["Desça no agachamento com o peito alto.", "Salte para cima com força.", "Aterrisse suave, com os joelhos levemente dobrados."] })
];

/* Entrenos de ejemplo: se usan mientras la dueña no publique los suyos.
   dias: 0 = domingo … 6 = sábado. tipo: "reps" o "seg". */
var RUTINAS_EJEMPLO = [
  { id: "full", nombre: N("Full body", "Full body", "Full body"), dias: [1, 4], ejercicios: [
    { id: "sentadilla", series: 4, reps: 8, tipo: "reps" }, { id: "peso-muerto", series: 3, reps: 10, tipo: "reps" },
    { id: "press-banca", series: 3, reps: 10, tipo: "reps" }, { id: "remo", series: 3, reps: 12, tipo: "reps", lado: true },
    { id: "plancha", series: 3, reps: 40, tipo: "seg" } ] },
  { id: "pierna", nombre: N("Pierna y glúteo", "Legs & glutes", "Perna e glúteo"), dias: [2], ejercicios: [
    { id: "hip-thrust", series: 4, reps: 10, tipo: "reps" }, { id: "sentadilla-bulgara", series: 3, reps: 10, tipo: "reps", lado: true },
    { id: "prensa", series: 3, reps: 12, tipo: "reps" }, { id: "curl-femoral", series: 3, reps: 12, tipo: "reps" },
    { id: "abduccion-cadera", series: 3, reps: 15, tipo: "reps" }, { id: "gemelos", series: 3, reps: 15, tipo: "reps" } ] },
  { id: "superior", nombre: N("Tren superior", "Upper body", "Membros superiores"), dias: [3], ejercicios: [
    { id: "press-militar", series: 3, reps: 10, tipo: "reps" }, { id: "jalon-pecho", series: 3, reps: 12, tipo: "reps" },
    { id: "flexiones", series: 3, reps: 10, tipo: "reps" }, { id: "elevaciones-laterales", series: 3, reps: 15, tipo: "reps" },
    { id: "curl-biceps", series: 3, reps: 12, tipo: "reps" }, { id: "extension-triceps", series: 3, reps: 12, tipo: "reps" } ] },
  { id: "core", nombre: N("Core y cardio", "Core & cardio", "Core e cardio"), dias: [5], ejercicios: [
    { id: "escaladores", series: 3, reps: 30, tipo: "seg" }, { id: "plancha-lateral", series: 3, reps: 30, tipo: "seg", lado: true },
    { id: "bicho-muerto", series: 3, reps: 10, tipo: "reps", lado: true }, { id: "burpees", series: 3, reps: 10, tipo: "reps" },
    { id: "saltos-tijera", series: 3, reps: 40, tipo: "seg" } ] }
];
