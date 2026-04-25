/* ================================================================
   LA ROSA DELS SONS - Motor del Joc
   Vanilla JS + Web Audio API + localStorage
   ================================================================ */

// ---------- Configuració dels Nivells (amb tresors èpics) ----------
const NIVELLS = [
    {
        id: 1,
        nom: 'Mar en Calma',
        tresor: "El Doblò d'Or Perdut",
        emoji: '🪙',
        descripcio: 'Intervals amples i clars. Fàcil de distingir per a noves orelles.',
        sonsMax: 10,
        vides: 5,
        centsMin: 800,
        centsMax: 1400,
        permetUnison: false,
        microtons: false,
    },
    {
        id: 2,
        nom: 'Brisa Forta',
        tresor: 'El Medalló del Capità Fantasma',
        emoji: '🎖️',
        descripcio: 'Intervals mitjans (3es i 4es). L\'oïda comença a afinar.',
        sonsMax: 10,
        vides: 5,
        centsMin: 300,
        centsMax: 550,
        permetUnison: false,
        microtons: false,
    },
    {
        id: 3,
        nom: 'Aigües Tèrboles',
        tresor: 'Les Perles Negres de la Sirena',
        emoji: '⚫',
        descripcio: 'Intervals curts (2es majors i menors). Atenció als detalls.',
        sonsMax: 10,
        vides: 5,
        centsMin: 100,
        centsMax: 220,
        permetUnison: false,
        microtons: false,
    },
    {
        id: 4,
        nom: 'La Boira',
        tresor: 'La Corona del Rei Submergit',
        emoji: '👑',
        descripcio: 'Barreja de tot + unísons. La boira confon les oïdes distretes.',
        sonsMax: 10,
        vides: 3,
        centsMin: 100,
        centsMax: 1400,
        permetUnison: true,
        microtons: false,
    },
    {
        id: 5,
        nom: 'El Kraken 🦑',
        tresor: 'El Cor del Kraken',
        emoji: '🦑',
        descripcio: 'Prova final: microtons (15-25 cents). Només per a mestres.',
        sonsMax: 20,
        vides: 3,
        centsMin: 15,
        centsMax: 1400,
        permetUnison: true,
        microtons: true,
    },
];

// ---------- Frases del Contramestre ----------
const DIALEGS = {
    inici: [
        "Capità, per on bufa el vent de la Rosa dels Sons?",
        "Atents a la brisa! Escolta el mar...",
        "Silenci a bord! El vent té un missatge per a nosaltres.",
        "Poseu l'orella al vent, Capità!",
        "Arr! Un nou so s'acosta des de l'horitzó!",
    ],
    encert: [
        "Bona oïda, Capità! Seguim el rumb!",
        "A tota vela! Excel·lent sentit musical!",
        "Llamps, Capità, teniu una oïda d'àliga marina!",
        "Perfecte! El vent ens és favorable!",
        "Arr! La tripulació està orgullosa de vós!",
        "Bon navegant! Endavant cap al tresor!",
    ],
    // Frases d'error alineades amb el DANY VISUAL: cada cop (colp rebut)
    // correspon a una part concreta del vaixell que es trenca.
    // Clau = nombre de cops rebuts fins ara (1 = primer error, 2 = segon...).
    errorPerColp: {
        1: [
            "Un cop al casc! Una primera esquerda a la fusta.",
            "Llamps! El vent ens ha sacsejat la proa.",
            "Una fusta ha saltat del casc, Capità!",
        ],
        2: [
            "La bandera pirata s'ha esquinçat! Perdem fama al mar.",
            "Arr! Els draps de la bandera volen al vent...",
            "Segon impacte! La bandera penja a trossos.",
        ],
        3: [
            "La vela superior s'ha trencat! Perdem velocitat.",
            "El pal cruix — una vela s'ha esquinçat!",
            "Tercera avaria! Els mariners pugen a cosir veles.",
        ],
        4: [
            "El casc s'obre! Entra aigua a la bodega!",
            "Avaria crítica! El vaixell s'inclina!",
            "Perillem, Capità! Només queda un alè de fusta!",
        ],
        5: [
            "Últim suspir! Un error més i anem al fons!",
            "El vaixell està mig enfonsat! CONCENTREU-VOS!",
        ],
    },
    enfonsament: [
        "El mar ens engoleix... El vaixell s'enfonsa!",
        "Tota la tripulació a terra! Anem al fons del mar...",
    ],
    derrota: [
        "El vaixell s'ha enfonsat a les profunditats... Recompondrem la nau i tornarem a salpar des d'aquest mateix port.",
    ],
    nivellSuperat: [
        "Terra a la vista! Anem cap a mars més perillosos!",
        "Victòria! Les teues oïdes són llegendàries!",
        "Nivell superat! Preparem-nos per nous reptes!",
    ],
    jocCompletat: [
        "Heu derrotat el Kraken! Sou el millor Capità dels set mars! 🏆",
    ],
};

// ---------- Tutorial: passos guiats ----------
const PASSOS_TUTORIAL = [
    {
        titol: 'Benvingut!',
        text: "Arr, Capità! Sóc Barba-Roja, el vostre contramestre. Us ensenyaré a llegir la Rosa dels Sons. " +
              "En aquest joc escoltareu DOS sons seguits i haureu d'endevinar si el segon PUJA, BAIXA o és IGUAL que el primer.",
        demo: null,
    },
    {
        titol: 'El botó del vent',
        text: "Premeu el botó \"🎵 Escoltar Vent\" per sentir els dos sons. El podeu repetir tantes vegades com vulgueu abans de respondre. Proveu-ho ara!",
        demo: null,
        requereixEscoltar: true,
    },
    {
        titol: 'Quan el vent PUJA',
        text: "Escolta: si el segon so és MÉS AGUT que el primer, el vent PUJA. Premeu \"Escoltar Vent\" i després el botó ↑ PUJAR. La fletxa us indica el camí!",
        p1: 300, p2: 500,
        respostaCorrecta: 'puja',
        pista: 'botoPuja',
    },
    {
        titol: 'Quan el vent BAIXA',
        text: "Ara al revés! Si el segon so és MÉS GREU, el vent BAIXA. Escolta i prem ↓ BAIXAR.",
        p1: 500, p2: 300,
        respostaCorrecta: 'baixa',
        pista: 'botoBaixa',
    },
    {
        titol: 'Quan els sons són IGUALS',
        text: "I si els dos sons són EXACTAMENT iguals? No hi ha vent! Escolta i prem — IGUAL. Aquest cas només apareix als nivells avançats.",
        p1: 400, p2: 400,
        respostaCorrecta: 'igual',
        pista: 'botoIgual',
    },
    {
        titol: 'El casc i els tresors',
        text: "Cada ronda compta: si encerteu, guanyeu un so; si falleu, es trenca un tauló del casc del vostre vaixell. Cada cop veureu una part diferent del vaixell malmesa: esquerdes, bandera, veles... Si perdeu totes les fustes, el vaixell s'enfonsa i recomenceu el nivell. Hi ha 5 tresors per conquerir, cadascun més difícil. Endavant, Capità!",
        demo: null,
        final: true,
    },
];

// ---------- Estat ----------
const estat = {
    pantallaActual: 'menu',
    nivellActual: 1,
    sonsCompletats: 0,
    vides: 5,
    maxNivellAssolit: 1,
    p1Freq: 0,
    p2Freq: 0,
    respostaCorrecta: null,
    reproduintSo: false,
    esperantResposta: false,
    audioContext: null,

    // Tutorial
    pasTutorial: 0,
    tutorialEsperaResposta: false,
    tutorialHaEscoltat: false,
};

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);

const el = {
    // Pantalles
    pantallaMenu: $('pantallaMenu'),
    pantallaSelector: $('pantallaSelector'),
    pantallaTutorial: $('pantallaTutorial'),
    pantallaJoc: $('pantallaJoc'),

    // Menú
    botoJugar: $('botoJugar'),
    botoComEsJuga: $('botoComEsJuga'),
    peuMenu: $('peuMenu'),

    // Selector
    graellaNivells: $('graellaNivells'),
    botoTornarMenu1: $('botoTornarMenu1'),

    // Tutorial
    botoTornarMenu2: $('botoTornarMenu2'),
    textTutorial: $('textTutorial'),
    progresTutorial: $('progresTutorial'),
    botoEscoltarTutorial: $('botoEscoltarTutorial'),
    tutBombetaP1: $('tutBombetaP1'),
    tutBombetaP2: $('tutBombetaP2'),
    tutBotoPuja: $('tutBotoPuja'),
    tutBotoIgual: $('tutBotoIgual'),
    tutBotoBaixa: $('tutBotoBaixa'),
    botoTutAnterior: $('botoTutAnterior'),
    botoTutSeguent: $('botoTutSeguent'),

    // Joc
    botoSortirJoc: $('botoSortirJoc'),
    valorNivell: $('valorNivell'),
    nomNivell: $('nomNivell'),
    nomTresor: $('nomTresor'),
    valorSons: $('valorSons'),
    valorMaxSons: $('valorMaxSons'),
    valorVides: $('valorVides'),
    valorMaxim: $('valorMaxim'),
    textDialeg: $('textDialeg'),
    emojiNpc: $('emojiNpc'),
    botoEscoltar: $('botoEscoltar'),
    botoPuja: $('botoPuja'),
    botoIgual: $('botoIgual'),
    botoBaixa: $('botoBaixa'),
    bombetaP1: $('bombetaP1'),
    bombetaP2: $('bombetaP2'),

    // Dany visual / escenari
    vaixell: document.querySelector('.vaixell'),
    aiguaPujant: $('aiguaPujant'),
    flashDany: $('flashDany'),
    indicadorDany: $('indicadorDany'),

    // Modal
    modal: $('modal'),
    titolModal: $('titolModal'),
    textModal: $('textModal'),
    botoModal: $('botoModal'),
    botoModalMenu: $('botoModalMenu'),
};

// ---------- localStorage ----------
const CLAU_STORAGE = 'rosa-dels-sons-max-nivell';

function carregaMaxNivell() {
    try {
        const guardat = localStorage.getItem(CLAU_STORAGE);
        const valor = guardat ? parseInt(guardat, 10) : 1;
        return (Number.isFinite(valor) && valor >= 1 && valor <= NIVELLS.length) ? valor : 1;
    } catch (e) {
        return 1;
    }
}

function guardaMaxNivell(nivell) {
    try {
        localStorage.setItem(CLAU_STORAGE, String(nivell));
    } catch (e) { /* ignorem */ }
}

// ---------- Utilitats ----------
const triaAleatori = (a) => a[Math.floor(Math.random() * a.length)];
const aleatoriEntre = (min, max) => Math.random() * (max - min) + min;
const centsARatio = (cents) => Math.pow(2, cents / 1200);

// ---------- Narrativa visual: estat del vaixell ----------

/**
 * Aplica danys VISUALS CUMULATIUS al vaixell: cada error afegeix una capa de
 * dany (dany-1, dany-2, dany-3, dany-4). Així cada cop que el jugador falla
 * veu un canvi immediat i concret al vaixell.
 *   Cop 1 → esquerda al casc
 *   Cop 2 → bandera esquinçada
 *   Cop 3 → vela superior trencada
 *   Cop 4 → vela inferior destrossada + fum + aigua
 */
function actualitzaDanyVaixell() {
    if (!el.vaixell) return;
    el.vaixell.classList.remove('dany-1', 'dany-2', 'dany-3', 'dany-4', 'enfonsant-se');

    const nivell = NIVELLS[estat.nivellActual - 1];
    const colpsRebuts = nivell.vides - estat.vides;
    const etapes = Math.min(4, Math.max(0, colpsRebuts));
    for (let i = 1; i <= etapes; i++) {
        el.vaixell.classList.add('dany-' + i);
    }
    // vides 0 → s'activa l'enfonsament des de mostraModalDerrota
}

function reseteaVaixell() {
    if (!el.vaixell) return;
    el.vaixell.classList.remove('dany-1', 'dany-2', 'dany-3', 'dany-4', 'enfonsant-se');
    if (el.aiguaPujant) {
        // Desactivem SENSE transició perquè l'aigua no es quedi tapant el
        // vaixell restaurat durant 2,5s (això feia que es veiés fosc).
        el.aiguaPujant.style.transition = 'none';
        el.aiguaPujant.classList.remove('activa');
        // Forcem reflow perquè el canvi s'apliqui abans de restaurar la transició
        void el.aiguaPujant.offsetWidth;
        el.aiguaPujant.style.transition = '';
    }
}

function flashDany() {
    if (!el.flashDany) return;
    el.flashDany.classList.remove('actiu');
    // Reinicia l'animació forçant un reflow
    void el.flashDany.offsetWidth;
    el.flashDany.classList.add('actiu');
    setTimeout(() => el.flashDany.classList.remove('actiu'), 600);
}

function mostraIndicadorDany(text) {
    if (!el.indicadorDany) return;
    el.indicadorDany.textContent = text;
    el.indicadorDany.classList.remove('actiu');
    void el.indicadorDany.offsetWidth;
    el.indicadorDany.classList.add('actiu');
    setTimeout(() => el.indicadorDany.classList.remove('actiu'), 1200);
}

/** Text de l'indicador flotant segons el cop rebut (alineat amb el dany visual). */
function textIndicadorPerColp(colpsRebuts, videsRestants) {
    if (videsRestants <= 0) return '💀 Ens enfonsem!';
    switch (colpsRebuts) {
        case 1: return 'Esquerda al casc!';
        case 2: return 'Bandera esquinçada!';
        case 3: return 'Vela trencada!';
        case 4: return 'Casc obert! Aigua!';
        default: return '⚠️ Últim alè!';
    }
}

/** Missatge d'error graduat segons el cop rebut. */
function missatgeErrorGraduat() {
    if (estat.vides <= 0) return triaAleatori(DIALEGS.enfonsament);
    const nivell = NIVELLS[estat.nivellActual - 1];
    const colps = nivell.vides - estat.vides;
    const clau = Math.max(1, Math.min(5, colps));
    const bloc = DIALEGS.errorPerColp[clau] || DIALEGS.errorPerColp[1];
    return triaAleatori(bloc);
}

// ---------- Gestió de Pantalles ----------
function canviaPantalla(nom) {
    const mapa = {
        menu: el.pantallaMenu,
        selector: el.pantallaSelector,
        tutorial: el.pantallaTutorial,
        joc: el.pantallaJoc,
    };
    Object.values(mapa).forEach(p => p.classList.remove('activa'));
    if (mapa[nom]) mapa[nom].classList.add('activa');
    estat.pantallaActual = nom;
}

// ---------- Motor d'Àudio ----------
function obteAudioContext() {
    if (!estat.audioContext) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        estat.audioContext = new Ctx();
    }
    if (estat.audioContext.state === 'suspended') {
        estat.audioContext.resume();
    }
    return estat.audioContext;
}

function reprodueixTo(frequencia, duracio, inici) {
    const ctx = obteAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequencia, inici);

    gain.gain.setValueAtTime(0, inici);
    gain.gain.linearRampToValueAtTime(0.3, inici + 0.03);
    gain.gain.setValueAtTime(0.3, inici + duracio - 0.08);
    gain.gain.linearRampToValueAtTime(0, inici + duracio);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(inici);
    osc.stop(inici + duracio + 0.05);
}

async function reprodueixParell(freq1, freq2, botoEscoltar, bombeta1Id, bombeta2Id) {
    if (estat.reproduintSo) return;
    estat.reproduintSo = true;
    if (botoEscoltar) botoEscoltar.disabled = true;

    const ctx = obteAudioContext();
    const ara = ctx.currentTime;
    const DURACIO = 0.6;
    const SILENCI = 0.3;

    reprodueixTo(freq1, DURACIO, ara + 0.05);
    reprodueixTo(freq2, DURACIO, ara + 0.05 + DURACIO + SILENCI);

    const b1 = $(bombeta1Id);
    const b2 = $(bombeta2Id);
    setTimeout(() => b1 && b1.classList.add('actiu'), 50);
    setTimeout(() => b1 && b1.classList.remove('actiu'), 50 + DURACIO * 1000);
    setTimeout(() => b2 && b2.classList.add('actiu'), 50 + (DURACIO + SILENCI) * 1000);
    setTimeout(() => b2 && b2.classList.remove('actiu'), 50 + (DURACIO * 2 + SILENCI) * 1000);

    const duracioTotalMs = (DURACIO * 2 + SILENCI + 0.15) * 1000;
    await new Promise((r) => setTimeout(r, duracioTotalMs));

    estat.reproduintSo = false;
    if (botoEscoltar) botoEscoltar.disabled = false;
}

// ================================================================
// JOC PRINCIPAL
// ================================================================

function generaRonda() {
    const nivell = NIVELLS[estat.nivellActual - 1];
    const p1 = aleatoriEntre(200, 500);
    let cents;
    let direccio;

    if (nivell.permetUnison && Math.random() < 0.2) {
        cents = 0;
        direccio = 0;
    } else {
        if (nivell.microtons && Math.random() < 0.3) {
            cents = aleatoriEntre(15, 25);
        } else {
            const min = nivell.microtons ? nivell.centsMin : Math.max(nivell.centsMin, 100);
            cents = aleatoriEntre(min, nivell.centsMax);
        }
        direccio = Math.random() < 0.5 ? 1 : -1;
    }

    let p2;
    if (direccio === 0) {
        p2 = p1;
    } else {
        p2 = p1 * centsARatio(cents * direccio);
    }

    if (p2 < 100) {
        p2 = p1 * centsARatio(cents); direccio = 1;
    } else if (p2 > 1200) {
        p2 = p1 * centsARatio(-cents); direccio = -1;
    }

    estat.p1Freq = p1;
    estat.p2Freq = p2;
    estat.respostaCorrecta = direccio === 0 ? 'igual' : (direccio === 1 ? 'puja' : 'baixa');
    estat.esperantResposta = true;

    mostraDialeg(triaAleatori(DIALEGS.inici));
    activaBotonsResposta();
}

function mostraDialeg(text) {
    el.textDialeg.textContent = text;
}

function activaBotonsResposta() {
    el.botoPuja.disabled = false;
    el.botoIgual.disabled = false;
    el.botoBaixa.disabled = false;
}

function desactivaBotonsResposta() {
    el.botoPuja.disabled = true;
    el.botoIgual.disabled = true;
    el.botoBaixa.disabled = true;
}

function pintaVides() {
    // Dibuixem taulons de fusta del casc en lloc de cors: narrativament,
    // cada fustó és una peça del vaixell que es trenca quan fallem.
    const nivell = NIVELLS[estat.nivellActual - 1];
    el.valorVides.innerHTML = '';
    for (let i = 0; i < nivell.vides; i++) {
        const intacte = i < estat.vides;
        const tasco = document.createElement('span');
        tasco.className = 'tasco' + (intacte ? '' : ' trencat');
        tasco.setAttribute('aria-label', intacte ? 'Fustó intacte' : 'Fustó trencat');
        el.valorVides.appendChild(tasco);
    }
}

function actualitzaHUD() {
    const nivell = NIVELLS[estat.nivellActual - 1];
    el.valorNivell.textContent = estat.nivellActual;
    el.nomNivell.textContent = nivell.nom;
    el.nomTresor.textContent = `${nivell.emoji} ${nivell.tresor}`;
    el.valorSons.textContent = estat.sonsCompletats;
    el.valorMaxSons.textContent = nivell.sonsMax;
    el.valorMaxim.textContent = estat.maxNivellAssolit;
    pintaVides();
}

function iniciaNivell(numNivell) {
    const nivell = NIVELLS[numNivell - 1];
    estat.nivellActual = numNivell;
    estat.sonsCompletats = 0;
    estat.vides = nivell.vides;
    reseteaVaixell();
    actualitzaHUD();
    actualitzaDanyVaixell();
    canviaPantalla('joc');
    mostraDialeg(`${nivell.emoji} Ens endinsem a la travessia "${nivell.nom}" per trobar "${nivell.tresor}". Prem "Escoltar Vent" per començar!`);
    desactivaBotonsResposta();
    // Generem la primera ronda silenciosament (sense overwrite del diàleg d'entrada)
    setTimeout(() => {
        generaRonda();
    }, 1500);
}

function gestionaResposta(resposta) {
    if (!estat.esperantResposta || estat.reproduintSo) return;
    estat.esperantResposta = false;
    desactivaBotonsResposta();

    const botoPremut = { puja: el.botoPuja, igual: el.botoIgual, baixa: el.botoBaixa }[resposta];
    const encertat = resposta === estat.respostaCorrecta;

    if (encertat) {
        botoPremut.classList.add('resposta-correcta');
        estat.sonsCompletats++;
        mostraDialeg(triaAleatori(DIALEGS.encert));
    } else {
        botoPremut.classList.add('resposta-incorrecta');
        estat.vides--;
        const nivell = NIVELLS[estat.nivellActual - 1];
        const colps = nivell.vides - estat.vides;
        mostraDialeg(missatgeErrorGraduat());
        flashDany();
        mostraIndicadorDany(textIndicadorPerColp(colps, estat.vides));
    }

    actualitzaHUD();
    actualitzaDanyVaixell();

    setTimeout(() => {
        botoPremut.classList.remove('resposta-correcta', 'resposta-incorrecta');
        const nivell = NIVELLS[estat.nivellActual - 1];

        if (estat.vides <= 0) {
            mostraModalDerrota();
        } else if (estat.sonsCompletats >= nivell.sonsMax) {
            mostraModalVictoria();
        } else {
            generaRonda();
        }
    }, 900);
}

function mostraModalDerrota() {
    mostraDialeg(DIALEGS.derrota[0]);

    // Activem animacions d'enfonsament abans d'obrir el modal
    if (el.vaixell) {
        el.vaixell.classList.remove('dany-1', 'dany-2', 'dany-3');
        el.vaixell.classList.add('enfonsant-se');
    }
    if (el.aiguaPujant) el.aiguaPujant.classList.add('activa');

    // El modal apareix quan ja es veu el vaixell enfonsar-se
    setTimeout(() => {
        el.titolModal.textContent = '⚓ El vaixell s\'ha enfonsat ⚓';
        el.textModal.textContent = DIALEGS.derrota[0];
        el.botoModal.textContent = 'Reconstruir el vaixell i tornar a salpar';
        el.botoModalMenu.style.display = '';
        el.modal.classList.add('visible');

        el.botoModal.onclick = () => {
            el.modal.classList.remove('visible');
            iniciaNivell(estat.nivellActual);
        };
        el.botoModalMenu.onclick = () => {
            el.modal.classList.remove('visible');
            tornaAlMenu();
        };
    }, 1600);
}

function mostraModalVictoria() {
    const seguentNivell = estat.nivellActual + 1;
    const nivellActualObj = NIVELLS[estat.nivellActual - 1];

    if (seguentNivell > NIVELLS.length) {
        // Joc complet
        mostraDialeg(DIALEGS.jocCompletat[0]);
        el.titolModal.textContent = '🏆 Llegenda dels Set Mars! 🏆';
        el.textModal.textContent = `${DIALEGS.jocCompletat[0]} Heu derrotat el Kraken i guardat el seu cor. Sou llegendari!`;
        el.botoModal.textContent = 'Tornar al menú';
        el.botoModalMenu.style.display = 'none';
        el.botoModal.onclick = () => {
            el.modal.classList.remove('visible');
            tornaAlMenu();
        };
    } else {
        const seguent = NIVELLS[seguentNivell - 1];
        mostraDialeg(triaAleatori(DIALEGS.nivellSuperat));
        el.titolModal.textContent = `🗺️ Tresor aconseguit: ${nivellActualObj.emoji} ${nivellActualObj.tresor}!`;
        el.textModal.textContent = `Has superat "${nivellActualObj.nom}". Ara ens endinsem a "${seguent.nom}" ` +
            `per trobar "${seguent.tresor}" amb ${seguent.vides} vides i ${seguent.sonsMax} sons.`;
        el.botoModal.textContent = `Endavant cap a ${seguent.nom}!`;
        el.botoModalMenu.style.display = '';

        if (seguentNivell > estat.maxNivellAssolit) {
            estat.maxNivellAssolit = seguentNivell;
            guardaMaxNivell(estat.maxNivellAssolit);
        }

        el.botoModal.onclick = () => {
            el.modal.classList.remove('visible');
            iniciaNivell(seguentNivell);
        };
        el.botoModalMenu.onclick = () => {
            el.modal.classList.remove('visible');
            tornaAlMenu();
        };
    }

    el.modal.classList.add('visible');
}

function tornaAlMenu() {
    reseteaVaixell();
    actualitzaPeuMenu();
    canviaPantalla('menu');
}

// ================================================================
// MENÚ PRINCIPAL
// ================================================================

function actualitzaPeuMenu() {
    const max = estat.maxNivellAssolit;
    if (max >= NIVELLS.length) {
        el.peuMenu.textContent = '🏆 Has completat tots els nivells! Tresor llegendari assolit.';
    } else {
        const nivell = NIVELLS[max - 1];
        el.peuMenu.textContent = `Rècord: Nivell ${max} — ${nivell.nom}`;
    }
}

// ================================================================
// SELECTOR DE NIVELLS
// ================================================================

function construeixSelector() {
    el.graellaNivells.innerHTML = '';
    NIVELLS.forEach((nivell, idx) => {
        const num = idx + 1;
        const desbloquejat = num <= estat.maxNivellAssolit;
        const recent = (num === estat.maxNivellAssolit) && !(estat.maxNivellAssolit >= NIVELLS.length && num === NIVELLS.length);

        const carta = document.createElement('div');
        carta.className = 'carta-nivell' + (desbloquejat ? '' : ' bloquejada') + (recent ? ' recent' : '');

        carta.innerHTML = `
            <div class="numero-nivell">${num}</div>
            <div class="estat-nivell">${desbloquejat ? '⚓' : '🔒'}</div>
            <div class="emoji-tresor">${nivell.emoji}</div>
            <div class="nom-tresor">${nivell.tresor}</div>
            <div class="nom-travesia">${nivell.nom}</div>
            <div class="info-nivell">
                <span>❤️ ${nivell.vides}</span>
                <span>🎵 ${nivell.sonsMax}</span>
            </div>
            <div class="descripcio-prova">${nivell.descripcio}</div>
        `;

        if (desbloquejat) {
            carta.addEventListener('click', () => {
                iniciaNivell(num);
            });
        }

        el.graellaNivells.appendChild(carta);
    });
}

// ================================================================
// TUTORIAL INTERACTIU
// ================================================================

function iniciaTutorial() {
    estat.pasTutorial = 0;
    estat.tutorialHaEscoltat = false;
    estat.tutorialEsperaResposta = false;
    mostraPasTutorial();
}

function mostraPasTutorial() {
    const pas = PASSOS_TUTORIAL[estat.pasTutorial];
    el.textTutorial.textContent = pas.text;
    el.progresTutorial.textContent = `Pas ${estat.pasTutorial + 1}/${PASSOS_TUTORIAL.length}`;

    // Reset botons
    el.tutBotoPuja.disabled = true;
    el.tutBotoIgual.disabled = true;
    el.tutBotoBaixa.disabled = true;
    [el.tutBotoPuja, el.tutBotoIgual, el.tutBotoBaixa].forEach(b => {
        b.classList.remove('pista', 'resposta-correcta', 'resposta-incorrecta');
    });
    el.botoEscoltarTutorial.disabled = false;

    // Navegació
    el.botoTutAnterior.disabled = estat.pasTutorial === 0;
    el.botoTutSeguent.disabled = false;

    estat.tutorialHaEscoltat = false;

    if (pas.requereixEscoltar) {
        // Demo lliure: el jugador pot prémer "escoltar" un parell aleatori ascendent
        estat.tutorialEsperaResposta = false;
        estat.p1Freq = 350;
        estat.p2Freq = 520;
        el.botoTutSeguent.disabled = true; // ha d'escoltar abans
    } else if (pas.respostaCorrecta) {
        // Pràctica dirigida
        estat.p1Freq = pas.p1;
        estat.p2Freq = pas.p2;
        estat.respostaCorrecta = pas.respostaCorrecta;
        estat.tutorialEsperaResposta = true;
        el.botoTutSeguent.disabled = true;

        // Només activem el botó correcte amb pista visual
        const mapaBotons = {
            puja: el.tutBotoPuja,
            igual: el.tutBotoIgual,
            baixa: el.tutBotoBaixa,
        };
        const boto = mapaBotons[pas.respostaCorrecta];
        if (boto) {
            boto.disabled = false;
            boto.classList.add('pista');
        }
    } else {
        estat.tutorialEsperaResposta = false;
    }

    // Últim pas: canviem el botó a "Començar aventura!"
    if (pas.final) {
        el.botoTutSeguent.textContent = '⚔️ Començar aventura!';
    } else {
        el.botoTutSeguent.textContent = 'Següent ▶';
    }
}

function escoltaTutorial() {
    reprodueixParell(estat.p1Freq, estat.p2Freq, el.botoEscoltarTutorial, 'tutBombetaP1', 'tutBombetaP2');
    estat.tutorialHaEscoltat = true;
    const pas = PASSOS_TUTORIAL[estat.pasTutorial];
    if (pas.requereixEscoltar) {
        el.botoTutSeguent.disabled = false;
    }
}

function respostaTutorial(resposta) {
    const pas = PASSOS_TUTORIAL[estat.pasTutorial];
    if (!estat.tutorialEsperaResposta) return;
    if (!estat.tutorialHaEscoltat) {
        el.textTutorial.textContent = "Primer premeu \"Escoltar Vent\" per sentir els dos sons!";
        return;
    }

    const mapaBotons = {
        puja: el.tutBotoPuja,
        igual: el.tutBotoIgual,
        baixa: el.tutBotoBaixa,
    };
    const boto = mapaBotons[resposta];
    boto.classList.remove('pista');

    if (resposta === pas.respostaCorrecta) {
        boto.classList.add('resposta-correcta');
        el.textTutorial.textContent = "Perfecte! Heu encertat. Premeu \"Següent\" per continuar.";
        estat.tutorialEsperaResposta = false;
        el.botoTutSeguent.disabled = false;
        // Desactivem tots els botons
        el.tutBotoPuja.disabled = true;
        el.tutBotoIgual.disabled = true;
        el.tutBotoBaixa.disabled = true;
    } else {
        boto.classList.add('resposta-incorrecta');
        setTimeout(() => boto.classList.remove('resposta-incorrecta'), 600);
        el.textTutorial.textContent = "No és correcte. Torneu a escoltar amb atenció i premeu el botó amb la fletxa brillant.";
    }
}

function tutorialSeguent() {
    const pas = PASSOS_TUTORIAL[estat.pasTutorial];

    if (pas.final) {
        // Acabem el tutorial, anem al selector per si vol triar nivell
        canviaPantalla('selector');
        construeixSelector();
        return;
    }

    estat.pasTutorial++;
    if (estat.pasTutorial >= PASSOS_TUTORIAL.length) {
        estat.pasTutorial = PASSOS_TUTORIAL.length - 1;
    }
    mostraPasTutorial();
}

function tutorialAnterior() {
    if (estat.pasTutorial > 0) {
        estat.pasTutorial--;
        mostraPasTutorial();
    }
}

// ================================================================
// ESDEVENIMENTS
// ================================================================

function registraEsdeveniments() {
    // Menú principal
    el.botoJugar.addEventListener('click', () => {
        construeixSelector();
        canviaPantalla('selector');
    });
    el.botoComEsJuga.addEventListener('click', () => {
        canviaPantalla('tutorial');
        iniciaTutorial();
    });

    // Tornar al menú
    el.botoTornarMenu1.addEventListener('click', tornaAlMenu);
    el.botoTornarMenu2.addEventListener('click', tornaAlMenu);
    el.botoSortirJoc.addEventListener('click', () => {
        if (confirm('Segur que vols abandonar la travessia actual? Perdràs el progrés d\'aquest nivell.')) {
            tornaAlMenu();
        }
    });

    // Joc
    el.botoEscoltar.addEventListener('click', () => {
        reprodueixParell(estat.p1Freq, estat.p2Freq, el.botoEscoltar, 'bombetaP1', 'bombetaP2');
    });
    el.botoPuja.addEventListener('click', () => gestionaResposta('puja'));
    el.botoIgual.addEventListener('click', () => gestionaResposta('igual'));
    el.botoBaixa.addEventListener('click', () => gestionaResposta('baixa'));

    // Tutorial
    el.botoEscoltarTutorial.addEventListener('click', escoltaTutorial);
    el.tutBotoPuja.addEventListener('click', () => respostaTutorial('puja'));
    el.tutBotoIgual.addEventListener('click', () => respostaTutorial('igual'));
    el.tutBotoBaixa.addEventListener('click', () => respostaTutorial('baixa'));
    el.botoTutSeguent.addEventListener('click', tutorialSeguent);
    el.botoTutAnterior.addEventListener('click', tutorialAnterior);

    // Teclat
    document.addEventListener('keydown', (e) => {
        if (el.modal.classList.contains('visible')) {
            if (e.key === 'Enter') {
                e.preventDefault();
                el.botoModal.click();
            }
            return;
        }

        if (estat.pantallaActual === 'joc') {
            switch (e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    if (!el.botoPuja.disabled) gestionaResposta('puja');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    if (!el.botoBaixa.disabled) gestionaResposta('baixa');
                    break;
                case 'ArrowLeft':
                case 'ArrowRight':
                    e.preventDefault();
                    if (!el.botoIgual.disabled) gestionaResposta('igual');
                    break;
                case ' ':
                case 'Enter':
                    e.preventDefault();
                    if (!el.botoEscoltar.disabled) {
                        reprodueixParell(estat.p1Freq, estat.p2Freq, el.botoEscoltar, 'bombetaP1', 'bombetaP2');
                    }
                    break;
            }
        } else if (estat.pantallaActual === 'tutorial') {
            switch (e.key) {
                case ' ':
                    e.preventDefault();
                    if (!el.botoEscoltarTutorial.disabled) escoltaTutorial();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    if (!el.tutBotoPuja.disabled) respostaTutorial('puja');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    if (!el.tutBotoBaixa.disabled) respostaTutorial('baixa');
                    break;
                case 'ArrowLeft':
                case 'ArrowRight':
                    e.preventDefault();
                    if (!el.tutBotoIgual.disabled) respostaTutorial('igual');
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (!el.botoTutSeguent.disabled) tutorialSeguent();
                    break;
            }
        } else if (estat.pantallaActual === 'menu') {
            if (e.key === 'Enter') el.botoJugar.click();
        }
    });
}

// ================================================================
// INICI
// ================================================================

function iniciaJoc() {
    estat.maxNivellAssolit = carregaMaxNivell();
    registraEsdeveniments();
    actualitzaPeuMenu();
    canviaPantalla('menu');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciaJoc);
} else {
    iniciaJoc();
}
