// Phrases typiques par style : chaque grille est assemblée à partir d'une ouverture, d'un milieu et d'une fin
// que l'on retrouve dans la tradition du style. Pour enrichir un style, il suffit d'ajouter une phrase à une liste.
//
// Une famille : { name, mode, scale?, why, tip, w:{ accord:[fonction, explication] }, open, mid, end, short? }
// Une phrase  : { b:[mesures], t:'ce qu'elle fait', l:1 si elle est réservée aux niveaux intermédiaire et avancé }
// Une mesure  : 'I7' ou, avec deux accords, 'I7 IV7'. Notation des accords : voir parseDeg dans harmony.js.

export const p = (bars, t, l = 0) => ({ b: bars.split('|').map(x => x.trim().split(/\s+/)), t, l });

const BLUES_W = {
  'v:m7': ['SD', 'v mineur : avec le I7 qui suit, il forme un ii–V vers le IV7. Couleur jazz-blues.'],
  'iv:m7': ['EMP', 'iv mineur : la tierce du IV7 descend d\'un demi-ton avant le retour sur I. Effet plaintif.'],
  '#iv:dim7': ['pass', 'Diminué de passage : la basse monte d\'un demi-ton après IV et pousse vers le I7.'],
  'bVI:7': ['tri', 'bVI7 : une septième placée un demi-ton au-dessus du V7, sur lequel elle glisse.'],
  'iii:m7': ['T', 'iii mineur : substitut de tonique, il prépare le VI7 (petit ii–V vers le ii).']
};

export const PHRASES = {
  blues: [
    {
      name: 'Blues 12 mesures', mode: 'major', weight: 5, sizes: [12, 16],
      why: 'Le blues tient en trois phrases de 4 mesures : on expose sur I7, on répond sur IV7, on conclut par le V7. Les bluesmen gardent cette forme et changent les accords à l\'intérieur.',
      tip: 'Chantez la forme : question, question répétée, réponse. Vos phrases de solo peuvent suivre le même plan.',
      w: BLUES_W, form16: 'oome',
      open: [
        p('I7 | I7 | I7 | I7', 'quatre mesures de I7 (« slow change »)'),
        p('I7 | IV7 | I7 | I7', 'passage au IV7 dès la 2e mesure (« quick change »)'),
        p('I7 | IV7 | I7 | v:m7 I7', 'un petit ii–V qui annonce le IV7', 1),
        p('I7 | IV7 #iv:dim7 | I7 | I7', 'un diminué de passage sous le quick change', 1),
        p('I7 | I7 | I7 | IV7 I7', 'un aller-retour rapide vers IV7 avant de changer')
      ],
      mid: [
        p('IV7 | IV7 | I7 | I7', 'IV7 puis retour au calme'),
        p('IV7 | #iv:dim7 | I7 | VI7', 'la basse monte de IV à #iv, puis VI7 relance', 1),
        p('IV7 | iv:m7 | I7 | VI7', 'le IV7 devient mineur : couleur plaintive', 1),
        p('IV7 | IV7 | I7 | iii:m7 VI7', 'un ii–V vers le ii, à la manière jazz', 1),
        p('IV7 | IV7 | I7 IV7 | I7', 'réponse courte de IV7 sur I7')
      ],
      end: [
        p('V7 | IV7 | I7 | V7', 'la descente V7–IV7–I7, la plus classique'),
        p('V7 | IV7 | I7 IV7 | I7 V7', 'la même descente avec un turnaround plus vif'),
        p('V7 | V7 | I7 | V7', 'deux mesures de V7 : la tension dure'),
        p('ii | V7 | I7 VI7 | ii V7', 'ii–V–I et turnaround jazz', 1),
        p('II7 | V7 | I7 | I7 V7', 'II7, dominante du V7, avant de conclure'),
        p('bVI:7 | V7 | I7 | I7 V7', 'bVI7 qui glisse d\'un demi-ton sur V7', 1)
      ]
    },
    {
      name: 'Blues 8 mesures', mode: 'major', weight: 3, sizes: [8, 4],
      why: 'Forme courte du blues : deux phrases de 4 mesures seulement. Les accords changent plus vite que dans un 12 mesures, on l\'entend souvent dans les blues lents et ragtime.',
      tip: 'Travaillez d\'abord les deux dernières mesures en boucle : c\'est le turnaround qui fait tourner la grille.',
      w: BLUES_W,
      open: [
        p('I7 | V7 | IV7 | IV7', 'V7 dès la 2e mesure, puis IV7'),
        p('I7 | I7 | IV7 | IV7', 'deux mesures de I7, deux de IV7'),
        p('I7 | III7 | IV7 | #iv:dim7', 'III7 puis basse chromatique IV–#iv', 1),
        p('I7 | I7 | IV7 | iv:m7', 'IV7 qui devient mineur', 1),
        p('I7 | IV7 | I7 | I7', 'quick change')
      ],
      end: [
        p('I7 | V7 | I7 IV7 | I7 V7', 'turnaround classique à deux accords par mesure'),
        p('I7 | VI7 | II7 V7 | I7 V7', 'cycle de dominantes VI7–II7–V7, son ragtime'),
        p('I7 V7 | I7 | V7 | I7 V7', 'réponses rapides entre I7 et V7'),
        p('V7 | IV7 | I7 IV7 | I7 V7', 'descente V7–IV7–I7'),
        p('I7 | V7 | I7 | V7', 'alternance simple, idéale pour débuter')
      ],
      short: [
        p('I7 | IV7 | I7 | V7', 'l\'essentiel du blues en 4 mesures'),
        p('I7 | VI7 | II7 | V7', 'turnaround ragtime, une dominante par mesure'),
        p('I7 | I7 | IV7 | V7', 'montée simple vers le V7'),
        p('I7 | IV7 #iv:dim7 | I7 | V7', 'basse chromatique au milieu', 1)
      ]
    },
    {
      name: 'Blues mineur', mode: 'minor', weight: 3, sizes: [8, 12, 16], form16: 'oome',
      why: 'Même architecture que le blues majeur, mais i et iv sont mineurs. Le V7 reste majeur : sa tierce est la sensible, et c\'est elle qui crée la tension.',
      tip: 'Pentatonique mineure partout, et visez la sensible (7e majeure de la tonalité) quand le V7 arrive.',
      w: {
        'bVI:7': ['SD', 'bVI7 : un demi-ton au-dessus du V7, il y glisse naturellement. La signature du blues mineur.'],
        'V7': ['D', 'Dominante majeure : sa tierce (la sensible) veut monter vers la tonique.']
      },
      open: [
        p('i | i | i | i', 'quatre mesures de tonique mineure'),
        p('i | iv | i | i', 'quick change en mineur'),
        p('i | V7 | i | i', 'une dominante dès la 2e mesure'),
        p('i | bVII | i | i', 'couleur éolienne avec bVII')
      ],
      mid: [
        p('iv | iv | i | i', 'réponse sur iv'),
        p('iv | bVII | bIII | i', 'détour par le relatif majeur'),
        p('iv | iv | i | V7', 'iv puis relance par V7')
      ],
      end: [
        p('bVI:7 | V7 | i | V7', 'bVI7 glisse sur V7'),
        p('ii° | V7b9 | i | V7', 'cadence ii°–V7♭9, plus jazz', 1),
        p('V7 | iv | i | i', 'descente V7–iv–i'),
        p('iv | V7 | i | V7', 'cadence parfaite en mineur')
      ]
    }
  ],

  flamenco: [
    {
      name: 'Por arriba (phrygien)', mode: 'major', scale: 'phrygDom', weight: 5,
      why: 'Le centre est un accord majeur, attiré par l\'accord situé un demi-ton au-dessus (bII). La tension ne vient pas d\'un V7 mais de cette descente d\'un demi-ton : c\'est la cadence andalouse vue depuis son arrivée.',
      tip: 'Restez sur l\'accord de repos avec un rasgueado, puis faites claquer le bII juste avant de revenir.',
      w: {
        'I:': ['T', 'Centre phrygien : accord majeur de repos, couleur espagnole.'],
        'bII:': ['D', 'bII : un demi-ton au-dessus du centre. C\'est lui qui joue le rôle de dominante.'],
        'bIII:': ['SD', 'bIII : troisième marche de la descente andalouse.'],
        'iv:m': ['SD', 'iv mineur : point de départ de la cadence andalouse.'],
        'bVI:': ['SD', 'bVI majeur : respiration lumineuse, fréquente dans les couplets de fandango.'],
        'bvii:m': ['SD', 'bvii mineur : couleur phrygienne, il ramène vers le centre.']
      },
      open: [
        p('I: | bII: | bII: | I:', 'balancement I–bII, cœur de la soleá'),
        p('I: | bII: | I: | bII:', 'aller-retour serré, comme un tango flamenco'),
        p('iv:m | bIII: | bII: | I:', 'cadence andalouse complète'),
        p('I: | I: | bII: | bII:', 'deux mesures de repos, deux de tension'),
        p('I: | bII: bIII: | bII: | I:', 'montée rapide jusqu\'à bIII et retour'),
        p('bVI: | bIII: | bII: | I:', 'départ lumineux sur bVI, puis la descente')
      ],
      mid: [
        p('bVI: | bII: | bVI: | bIII:', 'couplet de fandango, plus majeur'),
        p('iv:m | iv:m | bIII: | bIII:', 'on s\'installe sur iv et bIII'),
        p('bII: | bII: | bvii:m | I:', 'détour par bvii')
      ],
      end: [
        p('iv:m | bIII: | bII: | I:', 'cadence andalouse'),
        p('iv:m bIII: | bII: | I: | I:', 'cadence andalouse accélérée'),
        p('bII: | bIII: bII: | I: | I:', 'va-et-vient bII–bIII avant le repos'),
        p('bVI: | bIII: | bII: | I:', 'descente depuis bVI'),
        p('bII: | I: | bII: | I:', 'double conclusion bII–I')
      ]
    },
    {
      name: 'Rumba mineure', mode: 'minor', weight: 3,
      why: 'La rumba flamenca garde la couleur andalouse mais tourne autour d\'une vraie tonique mineure, avec une dominante V7 qui ramène à la maison.',
      tip: 'Le « golpe » (main qui frappe la table) remplace la caisse claire : gardez-le régulier.',
      w: { 'V:7': ['D', 'Dominante majeure : dernière marche de la descente andalouse, elle ramène vers i.'] },
      open: [
        p('i:m | bVII: | bVI: | V:7', 'descente andalouse'),
        p('i:m | iv:m | V:7 | i:m', 'cadence mineure simple'),
        p('i:m | i:m | iv:m | iv:m', 'deux mesures par accord, pour installer le rythme'),
        p('i:m | bVII: | bVII: | i:m', 'balancement i–bVII')
      ],
      mid: [
        p('iv:m | bVII: | bIII: | bVI:', 'cycle de quintes vers le relatif majeur'),
        p('bIII: | bVII: | iv:m | V:7', 'refrain dans le relatif majeur')
      ],
      end: [
        p('iv:m | i:m | V:7 | i:m', 'iv–i–V7–i, comme un refrain de rumba'),
        p('bVI: | V:7 | bVI: | V:7', 'suspense entre bVI et V7'),
        p('iv:m | bVII: | bVI: | V:7', 'descente qui part de iv'),
        p('iv:m i:m | V:7 | i:m | V:7', 'cadence rapide et relance')
      ]
    },
    {
      name: 'Alegrías (majeur)', mode: 'major', weight: 2,
      why: 'Les palos festifs comme les alegrías sont en majeur : presque uniquement tonique et dominante. Tout se joue dans le rythme et les remates (coups d\'arrêt).',
      tip: 'Marquez un arrêt net au début de la dernière mesure : c\'est le remate.',
      w: {},
      open: [
        p('I: | V:7 | V:7 | I:', 'tonique, deux dominantes, tonique'),
        p('I: | I: | V:7 | V:7', 'deux mesures par accord'),
        p('I: | V:7 | I: | V:7', 'alternance vive')
      ],
      mid: [p('IV: | I: | V:7 | I:', 'ouverture vers IV'), p('vi:m | ii:m | V:7 | I:', 'passage par le relatif mineur')],
      end: [
        p('IV: | I: | V:7 | I:', 'IV–I–V7–I, conclusion chantante'),
        p('V:7 | V:7 | I: | I:', 'longue dominante puis repos'),
        p('IV: V:7 | I: | V:7 | I:', 'cadence rapide répétée')
      ]
    }
  ],

  celtic: [
    {
      name: 'Air mixolydien', mode: 'major', scale: 'mixolydian', weight: 4,
      why: 'Mode majeur avec la 7e abaissée : l\'accord bVII, un ton sous la tonique, remplace la dominante. C\'est ce « double tonic » I–bVII qui donne le caractère écossais ou irlandais.',
      tip: 'Laissez une corde à vide (Ré ou La) sonner sous tous les accords, comme le bourdon d\'une cornemuse.',
      w: {
        'bVII:': ['MOD', 'bVII : un ton sous la tonique. Il contient la 7e mineure, note qui signe le mode.'],
        'v:m': ['MOD', 'v mineur : dominante sans sensible, retour en douceur vers I.']
      },
      open: [
        p('I: | I: | bVII: | bVII:', 'double tonic : deux mesures sur I, deux sur bVII'),
        p('I: | bVII: | I: | bVII:', 'balancement serré I–bVII'),
        p('I: | bVII: | IV: | I:', 'descente par bVII et IV'),
        p('I: | I: | IV: | bVII:', 'détour par IV avant bVII'),
        p('I: | v:m | bVII: | I:', 'v mineur, plus archaïque')
      ],
      mid: [p('IV: | I: | IV: | bVII:', 'partie B plus haute, sur IV'), p('bVII: | bVII: | I: | I:', 'partie B qui part de bVII')],
      end: [
        p('I: | bVII: | I: bVII: | I:', 'cadence I–bVII–I qui s\'accélère'),
        p('IV: | bVII: | I: | I:', 'IV–bVII–I, double cadence plagale'),
        p('I: | IV: bVII: | I: | I:', 'conclusion rapide sur la 2e mesure'),
        p('I: | bVII: | IV: bVII: | I:', 'retour par IV et bVII')
      ]
    },
    {
      name: 'Air dorien', mode: 'minor', scale: 'dorian', weight: 4,
      why: 'Mode mineur avec une 6te majeure : l\'accord IV est majeur, bVII remplace la dominante. Beaucoup de reels et de complaintes irlandaises sont doriens.',
      tip: 'Dans la mélodie, appuyez la 6te majeure sur l\'accord IV : c\'est elle qui distingue le dorien du mineur ordinaire.',
      w: {
        'IV:': ['MOD', 'IV majeur : il contient la 6te majeure, la note qui fait le dorien.'],
        'bVII:': ['MOD', 'bVII : un ton sous la tonique, il joue le rôle de dominante.'],
        'v:m': ['MOD', 'v mineur : dominante sans sensible, son ancien.']
      },
      open: [
        p('i:m | i:m | bVII: | bVII:', 'double tonic mineur : i puis bVII'),
        p('i:m | bVII: | i:m | bVII:', 'balancement i–bVII'),
        p('i:m | IV: | i:m | bVII:', 'la 6te majeure dès la 2e mesure'),
        p('i:m | bIII: | bVII: | i:m', 'passage par le relatif majeur')
      ],
      mid: [p('bIII: | bVII: | i:m | bVII:', 'partie B plus lumineuse'), p('bIII: | bIII: | bVII: | bVII:', 'partie B ample, deux mesures par accord')],
      end: [
        p('i:m | bVII: | i:m bVII: | i:m', 'cadence i–bVII–i qui s\'accélère'),
        p('bIII: | bVII: | i:m | i:m', 'bIII–bVII–i'),
        p('IV: | bVII: | i:m | i:m', 'IV majeur puis bVII'),
        p('i:m | v:m | i:m | i:m', 'cadence douce avec v mineur')
      ]
    },
    {
      name: 'Reel majeur', mode: 'major', weight: 3,
      why: 'Trois accords principaux et un relatif mineur, mais des changements rapides en fin de phrase : c\'est le rythme des accords qui relance la danse.',
      tip: 'Préparez les mesures à deux accords très lentement : elles tombent toujours en fin de phrase.',
      w: {},
      open: [
        p('I: | I: | IV: | V:', 'tonique installée, puis IV–V'),
        p('I: | vi:m | IV: | V:', 'passage par le relatif mineur'),
        p('I: | V: | vi:m | IV:', 'basse qui descend'),
        p('I: | IV: | I: | V:', 'question ouverte sur V')
      ],
      mid: [p('vi:m | IV: | I: | V:', 'partie B en mineur'), p('IV: | I: | ii:m | V:', 'partie B sur IV')],
      end: [
        p('I: | IV: V: | I: | I:', 'cadence rapide IV–V–I'),
        p('I: V: | vi:m IV: | I: V: | I:', 'deux accords par mesure jusqu\'au repos'),
        p('IV: | I: | V: | I:', 'IV–I–V–I'),
        p('vi:m | IV: V: | I: | I:', 'vi–IV–V–I')
      ]
    },
    {
      name: 'Complainte éolienne', mode: 'minor', weight: 2,
      why: 'Mineur naturel, sans sensible : bVI et bVII montent par tons vers la tonique. Couleur des complaintes et des slow airs.',
      tip: 'Jouez lentement et laissez chaque accord s\'éteindre un peu avant le suivant.',
      w: {},
      open: [
        p('i:m | bVI: | bVII: | i:m', 'montée bVI–bVII–i'),
        p('i:m | bIII: | bVII: | i:m', 'détour par le relatif majeur'),
        p('i:m | bVII: | bVI: | bVII:', 'descente puis remontée')
      ],
      mid: [p('bIII: | bVII: | bVI: | bVII:', 'refrain dans le relatif majeur')],
      end: [
        p('bVI: | bVII: | i:m | i:m', 'cadence éolienne'),
        p('iv:m | bVII: | i:m | i:m', 'iv–bVII–i'),
        p('bVI: bVII: | i:m | bVI: bVII: | i:m', 'cadence éolienne répétée')
      ]
    }
  ],

  afro: [
    {
      name: 'Highlife', mode: 'major', weight: 4,
      why: 'Le highlife ouest-africain tourne sur I, IV et V dans une lumière très majeure. La grille est courte et répétée : la richesse vient des guitares qui s\'entrecroisent.',
      tip: 'Répétez le même arpège sans l\'arrêter : seule la main gauche change.',
      w: {},
      open: [
        p('I: | IV: | V: | I:', 'cycle complet en 4 mesures'),
        p('I: | IV: | I: | V:', 'question ouverte sur V'),
        p('I: | I: | IV: | V:', 'tonique installée puis montée'),
        p('I: IV: | V: | I: IV: | V:', 'deux accords par mesure, plus dansant')
      ],
      mid: [p('IV: | IV: | I: | I:', 'pont sur IV'), p('ii:m | V: | ii:m | V:', 'pont ii–V')],
      end: [
        p('IV: | V: | I: | I:', 'IV–V–I'),
        p('I: IV: | V: | I: | V:', 'cadence rapide et relance'),
        p('ii:m | V: | I: | I:', 'ii à la place de IV'),
        p('V: | IV: | I: | V:', 'descente V–IV–I')
      ]
    },
    {
      name: 'Soukous', mode: 'major', weight: 2,
      why: 'Dans le « sebene » du soukous congolais, deux ou trois accords majeurs tournent sans fin pendant que la guitare solo enchaîne des motifs rapides.',
      tip: 'Commencez à mi-tempo : la régularité des doubles croches compte plus que la vitesse.',
      w: {},
      open: [
        p('I: | IV: | V: | IV:', 'boucle I–IV–V–IV'),
        p('I: | IV: | I: | IV:', 'deux accords seulement'),
        p('I: | V: | IV: | V:', 'V dès la 2e mesure')
      ],
      mid: [p('IV: | V: | IV: | V:', 'montée en tension sans tonique')],
      end: [
        p('I: | IV: | V: | IV:', 'la boucle continue'),
        p('I: | V: | IV: | V:', 'relance par V'),
        p('I: IV: | V: IV: | I: IV: | V:', 'accords deux fois plus rapides')
      ]
    },
    {
      name: 'Blues du désert', mode: 'minor', scale: 'pentaMin', weight: 4,
      why: 'Musique du Sahel : un seul centre mineur, une pentatonique et presque pas d\'harmonie. Les accords bVII, bIII ou iv ne font que colorer le bourdon.',
      tip: 'Gardez la corde grave comme bourdon et changez une seule note à la fois au-dessus.',
      w: {
        'bVII:': ['MOD', 'bVII : couleur de passage, le bourdon de tonique reste dans l\'oreille.'],
        'bIII:': ['MOD', 'bIII : relatif majeur, il éclaire la transe sans la casser.'],
        'iv:m': ['MOD', 'iv mineur : léger déplacement du centre, puis retour.']
      },
      open: [
        p('i:m | i:m | i:m | bVII:', 'trois mesures de bourdon, une de couleur'),
        p('i:m | bVII: | i:m | i:m', 'bVII en passage'),
        p('i:m | iv:m | i:m | i:m', 'iv en passage'),
        p('i:m | i:m | bIII: | bVII:', 'montée vers bIII')
      ],
      mid: [p('iv:m | iv:m | i:m | i:m', 'réponse sur iv, héritage commun avec le blues'), p('bIII: | bVII: | i:m | i:m', 'partie plus claire')],
      end: [
        p('bVII: | bVII: | i:m | i:m', 'bVII puis longue tonique'),
        p('iv:m | bVII: | i:m | i:m', 'iv–bVII–i'),
        p('bIII: bVII: | i:m | bIII: bVII: | i:m', 'réponse courte répétée')
      ]
    },
    {
      name: 'Afrobeat', mode: 'minor', scale: 'dorian', weight: 3,
      why: 'L\'afrobeat nigérian croise funk et highlife : un vamp dorien de deux accords tenu très longtemps, où chaque instrument joue un motif court.',
      tip: 'Choisissez un motif de deux ou trois notes et ne le changez plus : c\'est l\'empilement qui groove.',
      w: {
        'IV:7': ['MOD', 'IV7 : il contient la 6te majeure, la couleur dorienne.'],
        'bVII:': ['MOD', 'bVII : un ton sous le centre, simple appui avant le retour.'],
        'ii:m7': ['MOD', 'ii mineur : un ton au-dessus du centre, tension légère.']
      },
      open: [
        p('i:m7 | i:m7 | IV:7 | IV:7', 'deux mesures par accord'),
        p('i:m7 | IV:7 | i:m7 | IV:7', 'vamp serré'),
        p('i:m7 | i:m7 | i:m7 | IV:7', 'IV7 seulement en fin de phrase')
      ],
      mid: [p('bVII: | bVII: | i:m7 | i:m7', 'appel des cuivres sur bVII')],
      end: [
        p('i:m7 | ii:m7 | i:m7 | IV:7', 'ii en broderie'),
        p('bVII: | IV:7 | i:m7 | i:m7', 'bVII–IV7–i'),
        p('i:m7 | IV:7 | i:m7 bVII: | i:m7', 'réponse courte sur bVII')
      ]
    }
  ]
};
