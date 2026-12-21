// Mode « À la manière de » : chaque artiste règle la guitare, le tempo, l'accompagnement, les grilles,
// la rythmique, la gamme d'impro conseillée, une fiche et un exercice.
// Les grilles et les phrases sont originales : elles reprennent des habitudes de jeu, pas des morceaux.
//
// Pour ajouter un artiste, copier un bloc et remplir :
//   id, name, fam (famille du menu), guitar, style (accompagnement basse/batterie), bpm, keys? (tonalités par mode)
//   traits  : ce qui fait son son · sound : réglages conseillés · listen : un repère d'écoute
//   scales  : gammes d'impro, de la plus typique à la moins typique (clés de scales.js)
//   kits    : grilles, même format que phrases.js
//   pats    : rythmiques, une par niveau au moins « deb » (jetons décrits dans rhythm.js)
//   exo     : phrase à travailler. Une mesure = 8 ou 16 cases : « . » silence, « 0 » note visée de l'accord,
//             « 2 » / « -1 » notes plus haut / plus bas dans la gamme, « 0&2 » deux notes ensemble,
//             « > » et « < » note au-dessus puis demi-ton sous la prochaine note visée.
//             pool : 'chord5' pentatonique de l'accord, 'arp' arpège, 'grid' gamme de la grille, 'shape' doigté de l'accord
//             bass : cases où le pouce joue la basse (« B ») ou la basse alternée (« A »)
import { PHRASES, p } from './phrases.js';

const pat = (name, lvl, seq, tip, swing = false) => ({ name, lvl, steps: seq.split(' ').length, seq, tip, swing });

const LIST = [
  // ------------------------------------------------------------------ BLUES ET ROCK
  { id:'bbking', name:'B.B. King', fam:'Blues et rock', guitar:'lespaul', style:'blues', bpm:88, keys:{ major:[10,0,7,9], minor:[11,9,0] },
    traits:['Des phrases très courtes, puis du silence : la guitare répond à la voix.', 'Un vibrato rapide de la main gauche sur presque chaque note tenue.', 'Un mélange de pentatonique majeure et mineure, joué dans une toute petite zone du manche.', 'Presque pas d\'accords : le groupe tient l\'harmonie, la guitare chante.'],
    sound:'Micros combinés, son chaud à peine saturé. Attaque franche, une note à la fois.', listen:'« The Thrill Is Gone »',
    scales:['bluesMaj','bluesMin','pentaMin'], kits: PHRASES.blues,
    pats:[ pat('Accords posés sur 2 et 4', 'deb', '- - T - - - T -', 'Accords courts sur les temps 2 et 4 : ils laissent toute la place au chant.', true),
      pat('Réponse aux cuivres', 'int', 'T - - T - - T -', 'Trois accords brefs, comme une section de cuivres.', true) ],
    exo:{ name:'Dire beaucoup avec peu de notes', lvl:'deb', pool:'chord5', t:'R', a:'-1 0 . . . . . .', b:'. . 2 1 0 . . .',
      why:'Deux notes bien placées valent mieux qu\'une rafale. La première mesure pose une question, la deuxième répond.', how:'Tenez la note visée et faites-la vibrer jusqu\'au silence. Chantez la phrase avant de la jouer.' } },

  { id:'hendrix', name:'Jimi Hendrix', fam:'Blues et rock', guitar:'strat', style:'rock', bpm:92, keys:{ major:[4,9,2], minor:[4,9,1] },
    traits:['Rythmique et solo mêlés : des petites notes ornent chaque accord.', 'Le pouce passe au-dessus du manche pour tenir la basse et libérer les doigts.', 'L\'accord 7♯9, à la fois majeur et mineur, si lié à son nom que beaucoup l\'appellent « l\'accord Hendrix ».', 'Des enchaînements I–bIII–IV et bVI–bVII venus du blues et de la soul.'],
    sound:'Micro manche, ampli qui commence à saturer, volume baissé pour les accords et ouvert pour les solos.', listen:'« Little Wing », « Purple Haze »',
    scales:['pentaMin','bluesMin','dorian'],
    kits:[
      { name:'Rock psychédélique', mode:'major', scale:'pentaMin', weight:3, why:'Tous les accords sont majeurs ou de septième, posés sur les degrés de la pentatonique mineure (I, bIII, IV, bVII). La gamme mineure sur des accords majeurs crée la rugosité.', tip:'Au niveau avancé, le I devient 7♯9 : gardez-le court et mordant.',
        w:{ 'I:7#9':['T','I7♯9 : la tierce majeure et la b3 (♯9) sonnent ensemble. C\'est le frottement du blues dans un seul accord.'], 'bIII:':['EMP','bIII majeur : un degré de la pentatonique mineure, harmonisé en majeur.'], 'bVII:':['EMP','bVII majeur : mouvement rock vers IV ou I.'] },
        open:[ p('I:7#9 | I:7#9 | bIII: | IV:','riff sur I puis montée bIII–IV'), p('I:7#9 | bIII: | IV: | I:7#9','aller-retour serré'), p('I:7#9 | I:7#9 | bVII: | IV:','descente bVII–IV') ],
        end:[ p('bIII: | IV: | I:7#9 | I:7#9','bIII–IV–I'), p('bVII: | IV: | I:7#9 | I:7#9','double cadence plagale'), p('bIII: IV: | I:7#9 | bIII: IV: | I:7#9','réponses rapides') ] },
      { name:'Ballade ornée', mode:'minor', weight:3, why:'Une ballade soul : i, bIII, iv et bVII s\'enchaînent en laissant une corde commune, et chaque accord reçoit de petites broderies de pentatonique.', tip:'Gardez l\'accord posé et ajoutez une seule note au petit doigt avant d\'en chercher d\'autres.', w:{},
        open:[ p('i:m | bIII: | iv:m | i:m','départ mineur, éclairé par bIII'), p('i:m | bVI: | bIII: | bVII:','cycle qui monte vers le relatif majeur'), p('i:m | bVII: | bVI: | bVII:','va-et-vient sur bVI') ],
        end:[ p('v:m | iv:m | bIII: bVII: | i:m','retour en douceur par v mineur'), p('bVI: | bVII: | i:m | i:m','cadence éolienne'), p('iv:m | bVI: | bVII: | bVII:','suspension sur bVII') ] } ],
    pats:[ pat('Accord et basse au pouce', 'deb', 'B - D - B - D U', 'Pouce sur la basse, puis le reste de l\'accord.'), pat('Accord brodé', 'int', 'B - T - 2 1 2 -', 'Entre deux accords, les notes aiguës répondent : c\'est l\'idée des broderies.'), pat('Riff avec étouffés', 'adv', 'D - X D - X U X D - X U X U D -', 'Les étouffés remplissent les trous : la guitare devient percussion.') ],
    exo:{ name:'Broder un accord', lvl:'int', pool:'chord5', t:'3', a:'0&2 . -1 0 . 1&2 . .', b:'0 1 0 -1 0&2 . . .',
      why:'La rythmique et la mélodie viennent de la même position. On tourne autour de la tierce avec la pentatonique de l\'accord.', how:'Les notes doublées se jouent en barrant deux cordes. Liez les notes voisines en hammer-on et pull-off.' } },

  { id:'garymoore', name:'Gary Moore', fam:'Blues et rock', guitar:'lespaul', style:'ballade', bpm:66, keys:{ minor:[9,4,2,7] },
    traits:['Des notes tenues très longtemps, portées par le gain, avec un vibrato large.', 'Des bends montés exactement à la hauteur, sans vibrato pour tricher.', 'Des rafales de pentatonique mineure à deux notes par corde qui surgissent entre deux longues notes.', 'Des ballades mineures dont les accords descendent par quintes.'],
    sound:'Micro manche, beaucoup de gain, volume de la guitare autour de 7 dans les passages calmes.', listen:'« Still Got the Blues », « Parisienne Walkways »',
    scales:['pentaMin','aeolian','harmMin'],
    kits:[
      { name:'Ballade en cycle de quintes', mode:'minor', weight:4, why:'Les fondamentales descendent de quinte en quinte (iv–bVII–bIII–bVI–ii°–V–i). Chaque accord appelle le suivant : une mélodie très simple suffit à émouvoir.', tip:'Visez la tierce de chaque accord : reliées, elles forment déjà la mélodie.', w:{ 'V:7':['D','Dominante majeure : la sensible apporte la tension avant le retour en mineur.'] },
        open:[ p('iv:m7 | bVII:7 | bIII:maj7 | bVI:maj7','quatre accords en cycle de quintes'), p('i:m | iv:m7 | bVII:7 | bIII:maj7','le cycle part de la tonique'), p('i:m | i:m | iv:m7 | bVII:7','tonique installée avant le cycle') ],
        end:[ p('ii:m7b5 | V:7 | i:m | i:m','cadence ii°–V–i'), p('bVI:maj7 | V:7 | i:m | V:7','bVI–V puis relance'), p('iv:m7 | V:7 | i:m | i:m','iv–V–i') ] },
      { name:'Blues mineur lent', mode:'minor', weight:2, why:'Le blues mineur laisse beaucoup de place : peu d\'accords, longtemps tenus, pour que chaque note chante.', tip:'Laissez deux temps de silence après chaque phrase.', w:{ 'bVI:7':['SD','bVI7 : un demi-ton au-dessus de V7, il glisse dessus.'] },
        open:[ p('i:m7 | iv:m7 | i:m7 | i:m7','quick change'), p('i:m7 | i:m7 | i:m7 | i:m7','longue tonique') ],
        mid:[ p('iv:m7 | iv:m7 | i:m7 | i:m7','réponse sur iv') ],
        end:[ p('bVI:7 | V:7 | i:m7 | V:7','bVI7–V7–i'), p('iv:m7 | V:7 | i:m7 | i:m7','iv–V–i') ] } ],
    pats:[ pat('Arpège de ballade', 'deb', 'B 3 2 1 2 3 2 3', 'Laissez sonner l\'accord entier : l\'arpège porte le solo.'), pat('Accord puis arpège', 'int', 'D - - 3 2 1 2 -', 'Un accord posé sur 1, puis quelques notes.') ],
    exo:{ name:'Une longue note, puis une rafale', lvl:'int', pool:'chord5', t:'3', steps:16, a:'-1 . 0 . . . . . . . . . . . . .', b:'4 3 2 1 3 2 1 0 2 1 0 -1 0 . . .',
      why:'Le contraste fait l\'émotion : une mesure de chant, une mesure de vitesse.', how:'Mesure 1 : montez vers la note visée par un bend, sans vibrato au départ, puis faites vibrer. Mesure 2 : très lentement d\'abord, deux notes par corde.' } },

  { id:'bonamassa', name:'Joe Bonamassa', fam:'Blues et rock', guitar:'lespaul', style:'blues', bpm:84, keys:{ minor:[0,9,2], major:[9,7,2] },
    traits:['Un blues-rock nourri du blues anglais des années 60 et d\'Eric Johnson.', 'Des traits de pentatonique très rapides joués dans une petite zone du manche.', 'Des bends précis, parfois lancés avant le premier temps.', 'Un motif court répété et décalé pour faire monter la tension.'],
    sound:'Micro chevalet pour les traits rapides, micro manche volume baissé pour les passages chantés.', listen:'« Sloe Gin »',
    scales:['pentaMin','bluesMin','dorian'], kits:[ PHRASES.blues[2],
      { name:'Blues-rock mineur', mode:'minor', weight:4, why:'Le blues mineur rencontre le rock anglais : bVI et bVII élargissent la grille, le V7 garde la tension du blues.', tip:'Construisez votre solo sur trois tours : peu de notes, puis des bends, puis la vitesse.', w:{ 'V:7':['D','V7 : dominante majeure, la tension du blues mineur.'] },
        open:[ p('i:m7 | bVI:maj7 | bVII: | i:m7','montée bVI–bVII–i'), p('i:m7 | i:m7 | iv:m7 | i:m7','blues mineur'), p('i:m7 | bIII: | bVII: | iv:m7','descente rock') ],
        mid:[ p('iv:m7 | iv:m7 | i:m7 | i:m7','réponse sur iv'), p('bVI:maj7 | bVII: | i:m7 | i:m7','élan épique') ],
        end:[ p('iv:m7 | V:7 | i:m7 | V:7','iv–V–i et relance'), p('bVI:maj7 | V:7 | i:m7 | i:m7','bVI–V–i'), p('bVI:maj7 bVII: | i:m7 | bVI:maj7 V:7 | i:m7','deux réponses rapides') ] } ],
    pats:[ pat('Shuffle posé', 'deb', 'D - D U D - D U', 'Ternaire et lourd : chaque temps est appuyé.', true), pat('Accords et silences', 'int', 'D - X - T - X U', 'Accord, étouffé, accord : la main gauche coupe le son.', true) ],
    exo:{ name:'Motif de cinq notes', lvl:'adv', pool:'chord5', t:'R', steps:16, a:'4 3 2 1 0 3 2 1 0 -1 2 1 0 -1 -2 .', b:'0 . . . 1 . 0 . -1 . 0 . . . . .',
      why:'Un groupe de 5 notes sur un rythme à 4 se décale tout seul : l\'oreille entend de la vitesse et de la surprise avec une gamme simple.', how:'Accentuez la première note de chaque groupe de cinq. Commencez à la moitié du tempo.' } },

  { id:'knopfler', name:'Mark Knopfler', fam:'Blues et rock', guitar:'strat', style:'rock', bpm:112, keys:{ minor:[2,9,4], major:[7,2,9] },
    traits:['Pas de médiator : pouce, index et majeur, d\'où des notes qui claquent.', 'Des triades et des doubles notes tirées des accords plutôt que des gammes jouées d\'un bout à l\'autre.', 'Le pouce marque les basses, souvent étouffées, pendant que les doigts répondent.', 'Des accords mineurs qui descendent vers une dominante majeure.'],
    sound:'Micros chevalet et milieu combinés, son clair. Tirez les cordes avec le bout des doigts.', listen:'« Sultans of Swing »',
    scales:['pentaMin','aeolian','harmMin','penta'],
    kits:[
      { name:'Rock mineur au son clair', mode:'minor', weight:4, why:'La descente i–bVII–bVI–V donne une direction très forte ; le V majeur relance. Entre deux accords, la guitare commente avec des triades.', tip:'Remplissez seulement la fin de chaque mesure : l\'accord d\'abord, la réponse ensuite.', w:{ 'V:7':['D','V majeur : l\'arrivée de la descente, il relance vers i.'] },
        open:[ p('i:m | bVII: | bVI: | V:7','descente jusqu\'à la dominante'), p('i:m | i:m | bVII: bVI: | V:7','tonique tenue, puis descente rapide'), p('i:m | bIII: | bVII: | iv:m','couplet plus ouvert') ],
        mid:[ p('bIII: | bIII: | bVII: | bVII:','refrain dans le relatif majeur') ],
        end:[ p('bVI: | bVI: | bVII: | V:7','montée puis dominante'), p('bVI: bVII: | i:m | bVI: bVII: | i:m','boucle de solo bVI–bVII–i'), p('iv:m | bVII: | i:m | V:7','iv–bVII–i et relance') ] },
      { name:'Ballade folk-rock', mode:'major', weight:2, why:'Trois accords majeurs et le relatif mineur, dans un tempo retenu : la mélodie se glisse dans les accords.', tip:'Jouez une double note en haut de chaque accord avant de changer.', w:{},
        open:[ p('I: | IV: | I: | V:','simple et chantant'), p('I: | vi:m | IV: | V:','par le relatif mineur') ],
        end:[ p('IV: | I: | V: | I:','retour calme'), p('vi:m | IV: | V: | I:','vi–IV–V–I') ] } ],
    pats:[ pat('Pouce et deux doigts', 'deb', 'B - T - B - T -', 'Pouce étouffé sur 1 et 3, index et majeur tirent l\'accord sur 2 et 4.'), pat('Triade qui claque', 'int', 'B - T X - T X U', 'Tirez puis étouffez aussitôt : le silence fait le claquement.') ],
    exo:{ name:'Triades en réponse', lvl:'int', pool:'arp', t:'3', a:'. . 0&2 . 0 -1 0 .', b:'2 1 0 -1 0 . . .',
      why:'Chaque phrase est faite des notes de l\'accord : même sans accompagnement, on entend la grille.', how:'Pouce, index, majeur : un doigt par corde, sans médiator. Pincez les deux notes ensemble.' } },

  { id:'santana', name:'Carlos Santana', fam:'Blues et rock', guitar:'lespaul', style:'latin', bpm:112, keys:{ minor:[9,2,7,4] },
    traits:['Des notes tenues, presque chantées, sur des percussions latines.', 'Le mode dorien : un accord mineur et un IV7 qui tournent en boucle.', 'Des motifs de trois notes répétés pour faire monter la tension.', 'Sur l\'accord V7, le phrygien dominant apporte une couleur espagnole.'],
    sound:'Micro manche, gain généreux, tonalité un peu fermée. La wah laissée à mi-course fonctionne très bien.', listen:'« Oye Como Va », « Europa »',
    scales:['dorian','pentaMin','aeolian'],
    kits:[
      { name:'Vamp dorien latin', mode:'minor', scale:'dorian', weight:4, why:'i7 et IV7 tournent sans fin. Le IV7 contient la 6te majeure de la tonalité : c\'est la note claire du mode dorien.', tip:'Appuyez la 6te majeure sur le IV7, puis redescendez sur la tierce mineure du i.', w:{ 'IV:7':['MOD','IV7 : il contient la 6te majeure, couleur dorienne.'], 'bVII:':['MOD','bVII : simple passage avant de retrouver le centre.'] },
        open:[ p('i:m7 | IV:7 | i:m7 | IV:7','vamp i7–IV7'), p('i:m7 | i:m7 | IV:7 | IV:7','deux mesures par accord'), p('i:m7 IV:7 | i:m7 IV:7 | i:m7 IV:7 | i:m7','deux accords par mesure, comme un cha-cha') ],
        end:[ p('i:m7 | IV:7 | bVII: | IV:7','détour par bVII'), p('bVII: | IV:7 | i:m7 | i:m7','retour bVII–IV7–i'), p('i:m7 | IV:7 | i:m7 | i:m7','le vamp se pose') ] },
      { name:'Ballade latine mineure', mode:'minor', weight:3, why:'Un cycle de quintes en mineur (iv–bVII–bIII–bVI) puis ii°–V7–i : l\'harmonie du boléro sous une guitare rock.', tip:'Sur le V7, jouez le phrygien dominant.', w:{ 'V:7':['D','V7 : dominante majeure, terrain du phrygien dominant.'] },
        open:[ p('iv:m7 | bVII:7 | bIII:maj7 | bVI:maj7','cycle de quintes'), p('i:m | iv:m7 | V:7 | i:m','cadence de boléro') ],
        end:[ p('ii:m7b5 | V:7 | i:m | i:m','ii°–V7–i'), p('bVI:maj7 | V:7 | i:m | V:7','bVI–V7 puis relance') ] } ],
    pats:[ pat('Accords cha-cha', 'deb', '- - T - T - T -', 'Accords courts, le temps 1 reste vide pour la basse.'), pat('Montuno rock', 'int', 'T - - T - - T - T - - T - T - -', 'Accords syncopés : gardez le pied sur les quatre temps.') ],
    exo:{ name:'Motif de trois notes', lvl:'int', pool:'grid', t:'3', a:'0 1 2 0 1 2 0 1', b:'2 . . . 1 . 0 .',
      why:'Trois notes répétées sur un rythme à quatre se décalent et font monter la tension ; la longue note qui suit la libère.', how:'Accentuez une note sur trois. Tenez la première note de la 2e mesure le plus longtemps possible.' } },

  { id:'gilmour', name:'David Gilmour', fam:'Blues et rock', guitar:'strat', style:'ballade', bpm:68, keys:{ minor:[11,7,9,2], major:[7,2] },
    traits:['Des mélodies lentes où chaque note a sa place.', 'De grands bends, parfois de deux tons, montés doucement.', 'Beaucoup d\'espace, d\'écho et de notes tenues.', 'Les notes de l\'accord tombent toujours au bon moment.'],
    sound:'Micro manche, saturation douce, écho long réglé sur le tempo.', listen:'« Comfortably Numb », « Shine On You Crazy Diamond »',
    scales:['pentaMin','aeolian','dorian'],
    kits:[
      { name:'Ballade planante', mode:'minor', weight:4, why:'Peu d\'accords, longtemps tenus : bVII et bVI s\'éloignent doucement de la tonique, et iv ramène sans tension brutale.', tip:'Une phrase par accord, pas plus. Laissez l\'écho finir vos notes.', w:{},
        open:[ p('i:m | i:m | bVII: | bVII:','deux mesures par accord'), p('i:m | bVII: | bVI: | iv:m','longue descente'), p('i:m7 | IV:7 | i:m7 | IV:7','couleur dorienne') ],
        mid:[ p('bIII: | bVII: | bVI: | bIII:','refrain lumineux') ],
        end:[ p('bVI: bIII: | iv:m | i:m | i:m','bVI–bIII puis iv–i'), p('bVI: | bVII: | i:m | i:m','cadence éolienne'), p('iv:m | v:m | i:m | i:m','retour sans dominante majeure') ] } ],
    pats:[ pat('Arpège lent', 'deb', 'B - 3 - 2 - 1 -', 'Une note par temps ou presque : laissez tout résonner.'), pat('Arpège en vagues', 'int', 'B 3 2 1 2 1 2 3', 'Montez et descendez sans accent.') ],
    exo:{ name:'Une phrase qui respire', lvl:'deb', pool:'chord5', t:'3', a:'-1 . 0 . . . 1 .', b:'0 . . . . . . .',
      why:'Le silence et la durée comptent autant que les notes. La note visée est la tierce de chaque accord.', how:'Remplacez la première note par un bend lent vers la note visée. Attendez avant de jouer la suivante.' } },

  { id:'clapton', name:'Eric Clapton', fam:'Blues et rock', guitar:'strat', style:'blues', bpm:92, keys:{ major:[9,4,7,2], minor:[9,2,4] },
    traits:['Des phrases de blues courtes et chantantes, avec un vibrato ample et régulier.', 'Le va-et-vient entre pentatonique mineure et majeure au cours du même solo.', 'Un sens du placement : la phrase commence souvent juste après le temps 1.', 'Côté acoustique, des ballades aux doigts dont la basse descend pas à pas.'],
    sound:'Micro manche et tonalité baissée pour le fameux « woman tone » des années Cream ; sur Strat, micros combinés et saturation légère.', listen:'« Crossroads », « Layla », « Tears in Heaven »',
    scales:['pentaMin','bluesMaj','bluesMin','penta'],
    kits:[
      { name:'Blues-rock en septièmes', mode:'major', weight:4, why:'Le blues à trois accords, resserré et poussé par une rythmique rock. Chaque accord de septième accepte les deux pentatoniques, mineure et majeure.', tip:'Pentatonique majeure sur I7, mineure sur IV7 : le changement de couleur suffit à raconter quelque chose.', w:{ 'I:7':['blues','I7 : la tonique du blues est déjà une septième.'], 'IV:7':['blues','IV7 : sa septième est la b3 de la tonalité, la note bleue.'] },
        open:[ p('I:7 | IV:7 | I:7 | I:7','quick change'), p('I:7 | I:7 | I:7 | I:7','riff sur I7'), p('I:7 | bIII: | IV:7 | I:7','bIII venu du rock') ],
        mid:[ p('IV:7 | IV:7 | I:7 | I:7','réponse sur IV7') ],
        end:[ p('V:7 | IV:7 | I:7 | V:7','V–IV–I et relance'), p('V:7 | IV:7 | I:7 | I:7','V–IV–I'), p('bVII: IV: | I:7 | bVII: IV: | I:7','réponses rock') ] },
      { name:'Ballade acoustique à la basse descendante', mode:'major', weight:3, why:'La basse descend par degrés sous des accords simples (I–V–vi–IV), et une dominante secondaire vient éclairer la fin de phrase.', tip:'Faites entendre la basse d\'abord : elle porte l\'émotion, le reste accompagne.', w:{ 'III:7':['sec','III7 : dominante de vi, le moment où la chanson s\'assombrit.'], 'VI:7':['sec','VI7 : dominante de ii.'] },
        open:[ p('I: V: | vi:m | IV: | V:','descente rapide puis IV–V'), p('I: | V: | vi:m | IV:','un accord par mesure'), p('vi:m | III:7 | vi:m | IV:','départ dans l\'ombre') ],
        end:[ p('ii:m | V:7sus4 | I: | I:','ii–Vsus–I'), p('IV: | V: | I: | I:','cadence simple'), p('vi:m VI:7 | ii:m | V:7sus4 | I:','VI7 qui pousse vers ii') ] } ],
    pats:[ pat('Shuffle aux accords légers', 'deb', 'D - D U D - D U', 'Ternaire souple : le deuxième coup est plus léger.', true), pat('Accords et réponses', 'int', 'D - T - - 2 1 2', 'Un accord, puis trois petites notes pour répondre.', true) ],
    exo:{ name:'Majeur, puis mineur', lvl:'int', pool:'chord5', t:'3', a:'. 0 1 0 -1 . 0 .', b:'. 2 1 0 -1 0 . .',
      why:'La phrase démarre juste après le temps 1 et tourne autour de la tierce, là où majeur et mineur se croisent.', how:'Poussez légèrement la tierce avec le doigt (un petit bend d\'un quart de ton) et faites vibrer la dernière note.' } },

  { id:'frusciante', name:'John Frusciante', fam:'Blues et rock', guitar:'strat', style:'funk', bpm:88, keys:{ major:[4,2,9,7], minor:[9,4,11,2] },
    traits:['Peu de notes, beaucoup d\'air : la basse et la batterie remplissent le reste.', 'Des accords ornés au pouce et des triades, dans la lignée de Hendrix et Curtis Mayfield.', 'Des intervalles très écartés, joués en pinçant deux cordes éloignées et en étouffant celles du milieu.', 'Du funk sec dans les couplets, des accords ouverts et larges dans les refrains.'],
    sound:'Son clair et brillant, micro manche pour les couplets, saturation ou fuzz pour les solos.', listen:'« Under the Bridge », « Scar Tissue »',
    scales:['penta','pentaMin','aeolian','dorian'],
    kits:[
      { name:'Couplet-refrain en triades', mode:'major', weight:4, why:'Des triades toutes simples autour de vi, iii et IV : l\'harmonie hésite entre le majeur et son relatif mineur, d\'où ce mélange de soleil et de mélancolie.', tip:'Jouez les accords sur trois cordes aiguës et ajoutez une seule note de pentatonique entre deux.', w:{ 'bVII:':['EMP','bVII : emprunt mixolydien, une respiration rock.'] },
        open:[ p('I: | V: | vi:m | iii:m','descente douce'), p('I: | V: vi:m | IV: | I:','changement rapide au milieu'), p('vi:m | IV: | I: | V:','départ mineur') ],
        mid:[ p('IV: | vi:m | IV: | V:','pont suspendu') ],
        end:[ p('IV: | I: | V: | V:','fin ouverte'), p('vi:m iii:m | IV: | I: | I:','descente et repos'), p('bVII: | IV: | I: | I:','bVII–IV–I') ] },
      { name:'Funk-rock mineur', mode:'minor', weight:3, why:'Un ou deux accords mineurs pour le groove, puis bVI et bVII pour ouvrir le refrain.', tip:'Dans le couplet, jouez moins que ce que vous avez envie de jouer.', w:{ 'IV:7':['MOD','IV7 : la 6te majeure, couleur dorienne et funky.'] },
        open:[ p('i:m7 | i:m7 | i:m7 | IV:7','groove sur i'), p('i:m7 | v:m7 | i:m7 | v:m7','deux accords mineurs'), p('i:m | bVII: | iv:m | bVI:','couplet mélodique') ],
        end:[ p('bVI: | bVII: | i:m | i:m','refrain éolien'), p('bIII: | bVII: | iv:m | iv:m','refrain ouvert'), p('bVI: bVII: | i:m7 | bVI: bVII: | i:m7','relances rapides') ] } ],
    pats:[ pat('Triade et silence', 'deb', 'T - - X T - X -', 'Accord court, puis on étouffe : le silence groove.'), pat('Accord orné', 'int', 'B - T 2 1 2 T -', 'Le pouce tient la basse, les doigts brodent en haut.'), pat('Funk en doubles croches', 'adv', 'D X X U X X D X X U X X D U X X', 'Le poignet ne s\'arrête jamais, la main gauche choisit ce qui sonne.') ],
    exo:{ name:'Grands écarts', lvl:'int', pool:'arp', t:'R', a:'0&4 . . 0&3 . . 0&4 .', b:'0&3 . . -1&2 . . 0&3 .',
      why:'Deux notes éloignées suffisent à dire l\'accord et laissent énormément d\'espace.', how:'Pouce sur la corde grave, index ou majeur sur l\'aiguë. Couchez les doigts de la main gauche pour étouffer les cordes du milieu.' } },

  { id:'iommi', name:'Tony Iommi', fam:'Blues et rock', guitar:'lespaul', style:'metal', bpm:76, keys:{ minor:[4,9,2] },
    traits:['Des riffs lourds et lents en accords de puissance : la base du heavy metal.', 'Le triton (b5), l\'intervalle « du diable », au centre du riff.', 'Des trilles et des glissés sur les cordes graves.', 'Des solos en pentatonique mineure et blues, souvent doublés.'],
    sound:'SG ou Les Paul, saturation épaisse, beaucoup de médiums. Il jouait souvent accordé plus bas, avec des cordes fines.', listen:'« Black Sabbath », « Iron Man », « Paranoid »',
    scales:['bluesMin','pentaMin','aeolian','phrygian'],
    kits:[
      { name:'Riff au triton', mode:'minor', weight:4, why:'Des accords de puissance sur i et bV : trois tons les séparent, l\'écart le plus instable de la gamme. Joué lentement, il devient menaçant.', tip:'Plus c\'est lent, plus c\'est lourd. Laissez mourir chaque accord avant d\'attaquer le suivant.', w:{ 'bV:5':['x','bV : à un triton de la tonique, l\'intervalle qui a donné sa couleur sombre au heavy metal.'], 'bII:5':['EMP','bII : un demi-ton au-dessus de la tonique, menace phrygienne.'] },
        open:[ p('i:5 | i:5 | bV:5 | i:5','riff au triton'), p('i:5 | bV:5 | iv:5 | i:5','descente chromatique bV–iv'), p('i:5 | bII:5 | i:5 | bV:5','deux tensions') ],
        mid:[ p('iv:5 | iv:5 | bVI:5 | bVII:5','montée') ],
        end:[ p('bIII:5 | iv:5 | bV:5 iv:5 | i:5','montée puis chute'), p('bVI:5 | bVII:5 | i:5 | i:5','cadence éolienne'), p('bVII:5 | bV:5 iv:5 | i:5 | i:5','chute chromatique') ] },
      { name:'Heavy pentatonique', mode:'minor', weight:3, why:'Les fondamentales du riff suivent la pentatonique mineure (i, bIII, iv, bVII) : on peut jouer le riff et le solo avec les mêmes cinq notes.', tip:'Jouez la suite de fondamentales en glissant d\'un accord à l\'autre.', w:{},
        open:[ p('i:5 | bIII:5 iv:5 | i:5 | bVII:5','riff pentatonique'), p('i:5 | bIII:5 | iv:5 | i:5','montée lourde'), p('i:5 | i:5 | bVII:5 | bVII:5','galop sur deux accords') ],
        end:[ p('bIII:5 bVII:5 | i:5 | bIII:5 bVII:5 | i:5','relances'), p('bVI:5 | bVII:5 | i:5 | i:5','bVI–bVII–i'), p('iv:5 | bIII:5 | i:5 | i:5','descente') ] } ],
    pats:[ pat('Accords qui pèsent', 'deb', 'D - - - D - - -', 'Coups vers le bas uniquement, laissez gronder.'), pat('Riff étouffé', 'int', 'D - B B D - B B', 'Notes graves étouffées avec la paume, accords ouverts.'), pat('Galop', 'adv', 'D - B B D - B B D - B B D - D -', 'Une croche, deux doubles : le poignet reste souple.') ],
    exo:{ name:'Riff et trille', lvl:'int', pool:'chord5', t:'R', steps:16, a:'0 . . . 1 0 1 0 1 0 . . -1 . . .', b:'0 . . . 2 . . . 1 . 0 . . . . .',
      why:'Le trille fait vibrer une note grave sans ajouter d\'accord : le riff reste simple et devient inquiétant.', how:'N\'attaquez que la première note du trille, le reste se fait en hammer-on et pull-off.' } },

  // ------------------------------------------------------------------ POP ET CHANSON
  { id:'mccartney', name:'Paul McCartney', fam:'Pop et chanson', guitar:'acoustic', style:'pop', bpm:92, keys:{ major:[7,0,5,2], minor:[9,4] },
    traits:['Des lignes de basse chantantes : la guitare acoustique joue souvent mélodie et basse à la fois.', 'Des dixièmes (basse et tierce à l\'octave) qui montent le long du manche autour d\'une corde à vide.', 'Des basses qui descendent par degrés, façon music-hall.', 'Un accord emprunté au mineur (iv) ou une dominante secondaire pour surprendre.'],
    sound:'Guitare acoustique, pouce et index. La basse est aussi importante que la mélodie.', listen:'« Blackbird », « Yesterday »',
    scales:['ionian','penta','mixolydian'],
    kits:[
      { name:'Pop à la basse qui voyage', mode:'major', weight:5, why:'Des accords simples, mais une surprise par phrase : dominante secondaire, iv mineur ou bVII. La basse relie tout par petits pas.', tip:'Jouez d\'abord la basse seule : elle doit déjà être une mélodie.',
        w:{ 'iv:m':['EMP','iv mineur : une seule note descend d\'un demi-ton depuis IV. Nostalgie immédiate.'], 'bVII:':['EMP','bVII : emprunt mixolydien, très présent dans la pop anglaise.'], 'III:7':['sec','III7 : dominante de vi, elle éclaire puis assombrit.'], 'II:7':['sec','II7 : dominante du V, petite montée de lumière.'] },
        open:[ p('I: | III:7 | vi:m | IV:','III7 mène au relatif mineur'), p('I: | V: | vi:m | iii:m','basse descendante'), p('I: | ii:m | iii:m | IV:','montée par degrés'), p('I: | I: | II:7 | IV:','II7 qui glisse vers IV') ],
        mid:[ p('vi:m | III:7 | vi:m | II:7','pont plus sombre'), p('bVII: | IV: | I: | I:','pont par bVII') ],
        end:[ p('IV: | iv:m | I: | I:','IV–iv–I'), p('IV: | V: | I: | V:7','cadence claire'), p('II:7 | IV: iv:m | I: | I:','deux surprises de suite'), p('ii:m | V:7 | I: bVII: | I:','bVII glissé avant la fin') ] } ],
    pats:[ pat('Basse et mélodie', 'deb', 'P - 2 - P - 2 -', 'Pouce et doigt pincent ensemble, la corde du milieu répond.'), pat('Pincé et corde à vide', 'int', 'P 2 3 2 P 2 3 2', 'La corde répétée au centre reste égale pendant que basse et aigu avancent.'), pat('Pincé et gratté léger', 'adv', 'P - 2 - D - U - P 2 - 2 D - U -', 'Un pincé, un petit gratté de l\'index : les deux gestes doivent s\'enchaîner sans bruit.') ],
    exo:{ name:'Basse et chant ensemble', lvl:'int', pool:'shape', t:'top', a:'0 . -1 . 0 . -1 .', b:'0 . -1 . -2 . -1 .', bass:'B . . . A . . .',
      why:'Deux voix pour une seule guitare : le pouce avance pendant que l\'aigu chante.', how:'Jouez chaque voix seule, puis les deux. La basse ne doit pas couvrir la mélodie.' } },

  { id:'sheeran', name:'Ed Sheeran', fam:'Pop et chanson', guitar:'acoustic', style:'pop', bpm:92, keys:{ major:[7,2,4,0], minor:[4,9,11] },
    traits:['La guitare sert de batterie : la paume frappe les cordes sur 2 et 4.', 'Quatre accords qui tournent, empilés couche par couche avec un looper.', 'Des accords ouverts avec des notes communes dans l\'aigu.', 'Des arpèges très réguliers dans les ballades.'],
    sound:'Petite guitare acoustique, capodastre fréquent. Frappez les cordes au-dessus de la rosace pour la « caisse claire ».', listen:'« Thinking Out Loud »',
    scales:['penta','ionian','pentaMin'],
    kits:[
      { name:'Boucle pop', mode:'major', weight:4, why:'Une boucle de quatre accords qui ne se repose jamais tout à fait : on peut la répéter pendant toute la chanson et changer seulement les couches.', tip:'Imaginez trois couches : frappe, basse, arpège. Jouez-les l\'une après l\'autre.', w:{},
        open:[ p('I: | iii:m | IV: | V:','montée par iii'), p('I: | vi:m | IV: | V:','classique et tendre'), p('I: | V: | vi:m | IV:','l\'axe pop'), p('vi:m | IV: | I: | V:','même boucle, départ mineur') ],
        end:[ p('ii:m | V: | I: | I:','ii–V–I tout simple'), p('vi:m | V: | IV: | V:','marche qui relance'), p('IV: | I: | V: | vi:m','fin ouverte sur vi'), p('IV: V: | I: | IV: V: | I:','deux réponses rapides') ] },
      { name:'Boucle mineure percussive', mode:'minor', weight:2, why:'Des accords mineurs et majeurs du mineur naturel, sans dominante : la boucle roule sans s\'arrêter.', tip:'Le rythme passe avant l\'harmonie : gardez la frappe régulière.', w:{},
        open:[ p('i:m | iv:m | bVI: | bVII:','boucle dansante'), p('i:m | bVI: | bIII: | bVII:','boucle épique') ],
        end:[ p('i:m | iv:m | bVI: | bVII:','la boucle continue'), p('bVI: | bVII: | i:m | i:m','repos sur i') ] } ],
    pats:[ pat('Gratté et frappe', 'deb', 'D - X - D U X -', 'La frappe (X) remplace la caisse claire sur 2 et 4.'), pat('Frappe et syncopes', 'int', 'D - - D X - U - - U D - X - U -', 'Le bras ne s\'arrête jamais ; seuls certains passages touchent les cordes.'), pat('Arpège avec frappe', 'adv', 'B - 3 2 X - 1 2 A - 3 2 X - 1 -', 'Pouce et doigts, avec une frappe sur 2 et 4.') ],
    exo:{ name:'Deux couches en une', lvl:'deb', pool:'shape', t:'top', a:'0 . -1 . 0 . -1 -2', b:'0 . -1 . -2 . -1 .', bass:'B . . . B . . .',
      why:'Avant le looper, il faut savoir tenir deux couches à la fois : une basse et une petite mélodie.', how:'Ajoutez une frappe de la paume sur les temps 2 et 4 quand la phrase est fluide.' } },

  { id:'brassens', name:'Georges Brassens', fam:'Pop et chanson', guitar:'nylon', style:'chanson', bpm:116, keys:{ minor:[9,4,2], major:[0,7,9] },
    traits:['Une pompe discrète : basse au pouce, accord aux doigts.', 'Des changements d\'accords rapides, hérités du jazz, sous une mélodie simple.', 'Des dominantes en chaîne (VI7–II7–V7).', 'La guitare reste au service du texte.'],
    sound:'Guitare classique, jeu aux doigts, sans effet. Attaque sèche et régulière.', listen:'« Les Copains d\'abord »',
    scales:['aeolian','harmMin','ionian'],
    kits:[
      { name:'Valse des dominantes (majeur)', mode:'major', weight:3, why:'Des dominantes qui s\'enchaînent par quintes : chacune prépare la suivante, comme dans le swing des années 30.', tip:'Repérez la chaîne VI7–II7–V7 et chantez les fondamentales.', w:{},
        open:[ p('I: | I: | II:7 | V:7','II7 puis V7'), p('I: | VI:7 | II:7 | V:7','chaîne complète de dominantes'), p('I: | #i:dim7 | ii:m | V:7','diminué de passage',1) ],
        end:[ p('IV: | I: | V:7 | I:','conclusion de refrain'), p('II:7 | V:7 | I: | V:7','dernière chaîne et relance'), p('I: VI:7 | II:7 V:7 | I: | I:','deux accords par mesure') ] },
      { name:'Chanson mineure', mode:'minor', weight:3, why:'Mineur classique, avec un passage par le relatif majeur au milieu du couplet : le texte s\'éclaire puis retombe.', tip:'La basse du pouce raconte déjà l\'histoire : gardez-la régulière.', w:{ 'V:7':['D','V7 : dominante du mineur, elle ramène au couplet.'], 'I:7':['sec','I7 : la tonique devient dominante de iv.'] },
        open:[ p('i:m | V:7 | V:7 | i:m','tonique et dominante'), p('i:m | I:7 | iv:m | iv:m','I7 qui pousse vers iv'), p('i:m | iv:m | bVII:7 | bIII:','vers le relatif majeur') ],
        end:[ p('iv:m | i:m | V:7 | i:m','iv–i–V7–i'), p('bVI:7 | V:7 | i:m | i:m','bVI7–V7–i'), p('iv:m i:m | V:7 | i:m | V:7','fin rapide et relance') ] } ],
    pats:[ pat('Pompe à deux temps', 'deb', 'B - T - A - T -', 'Pouce sur 1 et 3, trois doigts sur 2 et 4, courts et secs.'), pat('Pompe avec rebond', 'int', 'B - T T A - T T', 'Le deuxième pincé est plus léger que le premier.') ],
    exo:{ name:'Pouce et doigts indépendants', lvl:'deb', pool:'shape', t:'top', a:'. . 0&-1 . . . 0&-1 .', b:'. . 0&-1 . . 0 -1 .', bass:'B . . . A . . .',
      why:'Cette pompe tient toute la chanson : le pouce doit devenir automatique pour laisser l\'attention au chant.', how:'Parlez ou chantez par-dessus dès que possible, même sans justesse.' } },

  // ------------------------------------------------------------------ VIRTUOSES MODERNES
  { id:'satriani', name:'Joe Satriani', fam:'Virtuoses modernes', guitar:'strat', style:'rock', bpm:112, keys:{ major:[4,9,2,0], minor:[4,9] },
    traits:['Des mélodies chantantes d\'abord, la technique ensuite.', 'Le legato : la main gauche lie les notes, la droite attaque peu.', 'Le mode lydien, majeur et lumineux avec sa quarte augmentée.', 'L\'« axe de hauteur » (pitch axis) : la basse reste, les modes changent au-dessus.'],
    sound:'Saturation chantante, un peu d\'écho. Volume baissé pour les accords.', listen:'« Flying in a Blue Dream »',
    scales:['lydian','mixolydian','dorian','pentaMin'],
    kits:[
      { name:'Rock lydien', mode:'major', scale:'lydian', weight:4, why:'I et II majeurs sur le même centre : l\'accord II contient la #4, la note qui fait flotter le mode lydien.', tip:'Finissez une phrase sur la #4 : elle doit sembler suspendue, pas fausse.',
        w:{ 'II:':['MOD','II majeur : il contient la #4 du mode lydien.'], 'vii:m':['MOD','vii mineur : autre accord qui contient la #4.'], 'V:':['MOD','V majeur : lumière stable, sans vraie tension.'], 'Imaj7#11':['T','Tonique lydienne : la #11 est dans l\'accord.'] },
        open:[ p('Imaj7#11 | Imaj7#11 | II: | II:','I puis II, deux mesures chacun'), p('I: | II: | I: | II:','balancement lydien'), p('Imaj7#11 | II: | V: | I:','détour par V') ],
        end:[ p('vii:m | II: | I: | I:','vii–II–I'), p('V: | II: | I: | I:','V–II–I'), p('II: | V: | Imaj7#11 | Imaj7#11','repos flottant') ] },
      { name:'Axe de hauteur', mode:'major', scale:'mixolydian', weight:3, why:'La fondamentale ne bouge jamais ; seule la qualité de l\'accord change. À chaque accord correspond un mode différent sur la même note : lydien, mixolydien, dorien, éolien.', tip:'Gardez la même corde de basse à vide et changez de mode à chaque accord : écoutez la couleur changer.',
        w:{ 'Imaj7#11':['T','Même fondamentale, couleur lydienne : jouez le mode lydien.'], 'I:7':['T','Même fondamentale, couleur mixolydienne.'], 'i:m7':['EMP','Même fondamentale en mineur : jouez dorien ou éolien.'], 'I:7sus4':['T','Même fondamentale, accord suspendu : ni majeur ni mineur.'] },
        open:[ p('Imaj7#11 | Imaj7#11 | i:m7 | i:m7','lydien puis dorien'), p('I:7sus4 | Imaj7#11 | I:7 | i:m7','quatre couleurs de suite'), p('I:7 | I:7 | i:m7 | i:m7','mixolydien puis dorien') ],
        end:[ p('Imaj7#11 | i:m7 | I:7 | I:7','trois modes en quatre mesures'), p('I:7sus4 | I:7sus4 | I:7 | I:7','suspension puis repos'), p('i:m7 | I:7 | i:m7 | I:7','clair-obscur') ] } ],
    pats:[ pat('Accords tenus et relance', 'deb', 'D - - - D - D U', 'Laissez sonner, puis relancez en fin de mesure.'), pat('Riff et accord ouvert', 'int', 'B - B D - B B - B - B D - - D U', 'Cordes graves étouffées, accords ouverts et brillants.') ],
    exo:{ name:'Vague en legato', lvl:'adv', pool:'grid', t:'R', steps:16, a:'0 1 2 1 2 3 2 3 4 3 4 5 4 3 2 1', b:'2 . . . 3 . 2 . 0 . . . . . . .',
      why:'Trois notes voisines qui montent d\'un cran à chaque fois : la main gauche fait presque tout le travail.', how:'N\'attaquez que la première note de chaque corde, liez le reste en hammer-on et pull-off. La 2e mesure est la mélodie : chantez-la.' } },

  { id:'petrucci', name:'John Petrucci', fam:'Virtuoses modernes', guitar:'lespaul', style:'metal', bpm:116, keys:{ minor:[4,2,9] },
    traits:['L\'aller-retour strict au médiator, d\'une précision mécanique.', 'Des riffs étouffés en doubles croches, qui changent souvent de mesure.', 'De grands arpèges clairs avec des accords ouverts (sus2, add9).', 'Des solos construits : mélodie, montée, puis vitesse.'],
    sound:'Saturation serrée et peu de basses pour les riffs ; son clair avec chorus et écho pour les arpèges.', listen:'« Glasgow Kiss »',
    scales:['aeolian','harmMin','phrygian','pentaMin'],
    kits:[
      { name:'Riff progressif', mode:'minor', weight:3, why:'Des accords de puissance sur le mineur naturel, avec un bII phrygien pour l\'ombre. L\'app reste en 4/4 ; l\'original joue souvent avec des mesures impaires.', tip:'Comptez à voix haute et accentuez un coup sur trois pour simuler une mesure impaire.', w:{ 'bII:5':['EMP','bII : demi-ton au-dessus de la tonique, couleur phrygienne.'] },
        open:[ p('i:5 | i:5 | bVI:5 | bVII:5','riff puis ouverture'), p('i:5 | bII:5 | i:5 | bVII:5','ombre phrygienne'), p('i:5 | bIII:5 | iv:5 | bVI:5','montée') ],
        end:[ p('bVI:5 | bVII:5 | i:5 | i:5','cadence éolienne'), p('iv:5 | bVI:5 | V:5 | V:5','suspension sur V'), p('bVI:5 bVII:5 | i:5 | bVI:5 bII:5 | i:5','réponses rapides') ] },
      { name:'Arpèges clairs', mode:'minor', weight:3, why:'Des accords sans tierce ou avec neuvième, égrenés lentement : l\'harmonie reste ouverte et prépare l\'entrée du riff.', tip:'Médiator en aller-retour même sur les arpèges : c\'est un excellent travail de précision.', w:{},
        open:[ p('i:m9 | bVI:maj7 | bIII:add9 | bVII:sus2','quatre couleurs ouvertes'), p('i:m | bVII:sus2 | bVI:sus2 | bVI:maj7','descente suspendue') ],
        end:[ p('iv:m9 | bVI:maj7 | bVII:sus4 | bVII:','suspension qui se résout'), p('bVI:add9 | bVII:sus2 | i:m9 | i:m','retour ample') ] } ],
    pats:[ pat('Croches étouffées et accord', 'deb', 'B B B B D - D -', 'Aller-retour strict : bas, haut, bas, haut.'), pat('Doubles croches accentuées', 'int', 'D B B D B B D B B D B B D - D -', 'Accents par trois sur un rythme à quatre : le riff semble boiter.'), pat('Arpège au médiator', 'int', 'B 3 2 1 2 3 2 1', 'Aller-retour strict même en changeant de corde.') ],
    exo:{ name:'Aller-retour strict', lvl:'adv', pool:'grid', t:'R', steps:16, a:'0 1 2 3 1 2 3 4 2 3 4 5 3 4 5 6', b:'6 5 4 3 5 4 3 2 4 3 2 1 3 2 1 0',
      why:'Des groupes de quatre notes qui montent puis redescendent : l\'exercice de vitesse le plus rentable.', how:'Bas-haut sans exception, au métronome. N\'augmentez que si cinq tours de suite sont propres.' } },

  { id:'asato', name:'Mateus Asato', fam:'Virtuoses modernes', guitar:'strat', style:'neosoul', bpm:76, keys:{ major:[4,9,2,7], minor:[1,6,11] },
    traits:['Accords et mélodie ne font qu\'un : la guitare s\'accompagne elle-même.', 'Des doubles notes en sixtes et en dixièmes, reliées par des glissés.', 'Médiator et doigts combinés pour un toucher très doux.', 'Des phrases vocales, puis une rafale de pentatonique.'],
    sound:'Micro manche, son à peine saturé, réverbe et écho courts. L\'attaque règle la saturation.', listen:'« The Breakup Song »',
    scales:['penta','ionian','pentaMin','dorian'],
    kits:[
      { name:'Néo-soul chantante', mode:'major', weight:4, why:'Des accords de septième et de neuvième qui bougent par petits pas, avec une dominante secondaire ou un iv mineur pour l\'émotion.', tip:'Gardez toujours une note de l\'accord précédent dans l\'accord suivant.',
        w:{ 'iv:m7':['EMP','iv mineur emprunté : la couleur nostalgique du gospel.'], 'III:7':['sec','III7 : dominante de vi, couleur soul.'] },
        open:[ p('I:maj9 | iii:m7 | vi:m9 | IV:maj7','descente douce'), p('IV:maj7 | III:7 | vi:m9 | I:7','dominantes secondaires'), p('I:add9 | V:sus4 | vi:m7 | IV:maj9','pop enrichie') ],
        end:[ p('ii:m9 | V:7sus4 | I:maj9 | I:maj9','ii–V suspendu'), p('IV:maj7 | iv:m7 | I:maj7 | I:maj7','IV–iv–I'), p('IV:maj7 iii:m7 | ii:m9 | I:maj9 | V:7sus4','descente par degrés') ] } ],
    pats:[ pat('Accord et réponse', 'deb', 'T - - 1 2 - 1 -', 'Accord pincé, puis deux ou trois notes aiguës qui répondent.'), pat('Accord brodé', 'int', 'BT - - 1 - 2 1 - T - - 2 - 1 2 3', 'Médiator sur la basse, doigts sur les aigus.') ],
    exo:{ name:'Doubles notes glissées', lvl:'int', pool:'chord5', t:'3', a:'0&2 . 1&2 . 0&2 . . .', b:'0 1 2 3 2 1 0&2 .',
      why:'Deux notes suffisent à faire entendre l\'accord et la mélodie à la fois.', how:'Glissez d\'une double note à l\'autre sans relâcher la pression. La 2e mesure se joue plus légère, presque murmurée.' } },

  { id:'mancuso', name:'Matteo Mancuso', fam:'Virtuoses modernes', guitar:'strat', style:'funk', bpm:100, keys:{ minor:[9,4,2,7], major:[9,4] },
    traits:['Guitare électrique sans médiator, avec une main droite formée au classique.', 'Annulaire, majeur, index en rotation sur les gammes ; pouce et doigts sur les arpèges.', 'Un mélange de jazz, de rock et de fusion.', 'Des arpèges qui traversent tout le manche avec un son très égal.'],
    sound:'Saturation légère et égale. Attaque aux doigts près du micro manche.', listen:'« Silkroad »',
    scales:['dorian','mixolydian','melMin','pentaMin'],
    kits:[
      { name:'Fusion dorienne', mode:'minor', scale:'dorian', weight:4, why:'Un centre dorien, élargi par des accords majeurs 7 venus d\'ailleurs : l\'oreille garde la tonique, l\'impro change de couleur.', tip:'Sur chaque maj7, essayez le mode lydien.', w:{ 'IV:9':['MOD','IV9 : la 6te majeure du mode dorien.'], 'bIII:maj7':['MOD','bIIImaj7 : relatif majeur, plus clair.'], 'bVI:maj7':['EMP','bVImaj7 : hors du dorien, jouez lydien sur cet accord.'], 'bII:maj7':['EMP','bIImaj7 : un demi-ton au-dessus, couleur lydienne très fusion.'] },
        open:[ p('i:m9 | IV:9 | i:m9 | IV:9','vamp dorien'), p('i:m9 | i:m9 | bIII:maj7 | IV:9','détour par bIII'), p('i:m9 | bVI:maj7 | bIII:maj7 | IV:9','maj7 empruntés') ],
        end:[ p('ii:m7b5 | V:7#9 | i:m9 | i:m9','ii–V mineur, tension jazz'), p('bVI:maj7 | bII:maj7 | i:m9 | i:m9','deux maj7 en chute'), p('iv:m9 | bVII:13 | i:m9 | V:7#9','cadence élargie et relance') ] } ],
    pats:[ pat('Funk pincé', 'deb', 'T - X - T X - T', 'Trois doigts pincent l\'accord, puis se reposent aussitôt sur les cordes.'), pat('Arpège classique', 'int', 'B - 3 2 1 2 3 2 A - 3 2 1 2 3 2', 'Pouce puis index, majeur, annulaire : une corde par doigt.') ],
    exo:{ name:'Arpèges sans médiator', lvl:'adv', pool:'arp', t:'R', steps:16, a:'0 1 2 3 4 3 2 1 0 1 2 3 4 5 4 3', b:'5 4 3 2 4 3 2 1 3 2 1 0 0 . . .',
      why:'Traverser les cordes avec une attaque parfaitement égale : c\'est la base de cette technique.', how:'Sur une même corde, alternez annulaire, majeur, index. En changeant de corde, gardez un doigt par corde. Sans médiator, donc.' } },

  // ------------------------------------------------------------------ JAZZ ET SWING
  { id:'django', name:'Django Reinhardt', fam:'Jazz et swing', guitar:'nylon', style:'manouche', bpm:160, keys:{ minor:[9,2,7,4], major:[7,0,2] },
    traits:['La pompe : toute la section rythmique dans une seule main droite.', 'Des arpèges plutôt que des gammes, avec des approches par demi-tons.', 'Des accords de sixte et des diminués qui se déplacent de 3 cases en 3 cases.', 'Des solos joués surtout avec deux doigts de la main gauche, après sa brûlure.'],
    sound:'Attaque forte au médiator épais, près du chevalet, sans amplification.', listen:'« Minor Swing », « Nuages »',
    scales:['harmMin','dorian','ionian'],
    kits:[
      { name:'Swing mineur', mode:'minor', weight:4, why:'i6, iv6 et V7 suffisent : la sixte ajoutée au mineur donne la couleur tzigane, le diminué relie les accords.', tip:'Travaillez la pompe seule, très lentement : temps 2 et 4 secs.', w:{ 'V:7':['D','V7 : tension principale, avec le mineur harmonique.'], 'bVI:7':['SD','bVI7 : il glisse d\'un demi-ton sur V7.'] },
        open:[ p('i:m6 | i:m6 | iv:m6 | iv:m6','deux mesures par accord'), p('i:m6 | iv:m6 | V:7 | i:m6','cadence complète'), p('i:m6 | #i:dim7 | iv:m6 | iv:m6','diminué de passage',1) ],
        mid:[ p('iv:m6 | iv:m6 | i:m6 | i:m6','réponse sur iv'), p('ii:m7b5 | V:7 | i:m6 | i:m6','ii–V–i') ],
        end:[ p('V:7 | V:7 | i:m6 | i:m6','longue dominante'), p('bVI:7 | V:7 | i:m6 | V:7','bVI7–V7 et relance'), p('iv:m6 | i:m6 | V:7 | i:m6','iv–i–V7–i') ] },
      { name:'Swing majeur', mode:'major', weight:3, why:'I6 et une chaîne de dominantes : l\'harmonie des standards des années 30, qui tourne toute seule.', tip:'Sur chaque dominante, essayez l\'arpège diminué placé un demi-ton au-dessus de sa fondamentale.', w:{},
        open:[ p('I:6 | I:6 | II:7 | II:7','II7 longuement tenu'), p('I:6 | VI:7 | ii:m7 | V:7','anatole'), p('I:6 #i:dim7 | ii:m7 V:7 | I:6 | I:6','diminué de passage',1) ],
        end:[ p('ii:m7 | V:7 | I:6 | V:7','ii–V–I et relance'), p('IV:6 | iv:m6 | I:6 VI:7 | II:7 V:7','IV–iv puis turnaround'), p('II:7 | V:7 | I:6 | I:6','chaîne courte') ] } ],
    pats:[ pat('Pompe', 'deb', 'B - D - A - D -', 'Basse sur 1 et 3, accord très court sur 2 et 4.', true), pat('Pompe avec levée', 'int', 'D - D U D - D U', 'La petite levée avant les temps 1 et 3 fait rebondir la pompe.', true) ],
    exo:{ name:'Arpège et approche', lvl:'int', pool:'arp', t:'R', a:'0 1 2 3 2 1 > <', b:'3 2 1 0 . . > <',
      why:'L\'arpège dit l\'accord ; les deux dernières notes encadrent la cible suivante (au-dessus, puis un demi-ton au-dessous). La ligne ne s\'arrête jamais.', how:'Accentuez la note visée au temps 1. En swing, les croches sont presque égales à tempo rapide.' } },

  { id:'lespaul', name:'Les Paul', fam:'Jazz et swing', guitar:'lespaul', style:'manouche', bpm:144, keys:{ major:[7,10,3,0] },
    traits:['De petits motifs de trois notes promenés dans toute la gamme.', 'Des arpèges sur deux ou trois octaves, abordés un demi-ton plus bas.', 'Des hammer-on et pull-off très rapides, répétés comme un trille.', 'Un pionnier de l\'enregistrement multipiste : il empilait ses propres guitares.'],
    sound:'Son très clair, micro manche, écho court. Notes piquées.', listen:'« How High the Moon » (avec Mary Ford)',
    scales:['ionian','bluesMaj','mixolydian'],
    kits:[
      { name:'Swing pop des années 50', mode:'major', weight:4, why:'Des standards brillants : ii–V qui se déplacent, dominantes secondaires et un iv mineur juste avant de conclure.', tip:'Jouez la mélodie simplement, puis ornez une seule mesure sur quatre.', w:{ 'iv:m6':['EMP','iv mineur 6 : couleur nostalgique avant le retour sur I.'], 'i:m7':['EMP','La tonique devient mineure : elle ouvre un ii–V vers bVII.'], 'bVII:maj7':['EMP','bVII : tonalité voisine, atteinte par son propre ii–V.'], 'IV:7':['sec','IV7 : ici dominante de bVII.'] },
        open:[ p('I:6 | I:6 | i:m7 | IV:7','la tonique passe en mineur : modulation en vue'), p('I:6 | VI:7 | II:7 | V:7','chaîne de dominantes'), p('I:6 | I:7 | IV:6 | iv:m6','IV puis iv mineur') ],
        mid:[ p('bVII:maj7 | bVII:maj7 | ii:m7 | V:7','passage dans la tonalité de bVII') ],
        end:[ p('ii:m7 | V:7 | I:6 | I:6','ii–V–I'), p('I:6 VI:7 | ii:m7 V:7 | I:6 | V:7','turnaround rapide'), p('IV:6 | iv:m6 | I:6 | V:7','cadence mineure empruntée') ] } ],
    pats:[ pat('Quatre temps légers', 'deb', 'D - D - D - D -', 'Accords courts et égaux, presque sans saturation.', true), pat('Basse et accord', 'int', 'B - T - A - T U', 'Une pompe claire, avec une petite levée.', true) ],
    exo:{ name:'Motif promené dans la gamme', lvl:'int', pool:'grid', t:'3', a:'0 -1 -2 -1 -2 -3 -2 -3', b:'0 1 0 1 0 . . .',
      why:'Un motif de trois notes, répété un cran plus bas à chaque fois, suffit à remplir une mesure avec élégance.', how:'Mesure 2 : un seul coup de médiator, tout le reste en hammer-on et pull-off.' } },

  { id:'wes', name:'Wes Montgomery', fam:'Jazz et swing', guitar:'lespaul', style:'jazz', bpm:120, keys:{ major:[5,10,3,0], minor:[0,5,7] },
    traits:['Tout au pouce, sans médiator : une attaque ronde et feutrée.', 'Des solos construits en trois étages : notes seules, octaves, puis accords.', 'Des phrases courtes et très rythmées, reprises et développées.', 'Un sens du blues présent même dans les standards.'],
    sound:'Micro manche, tonalité presque fermée, aucun gain.', listen:'« Four on Six », « West Coast Blues »',
    scales:['dorian','mixolydian','ionian','pentaMin'],
    kits:[
      { name:'Standard hard bop', mode:'major', weight:3, why:'Des ii–V–I qui s\'enchaînent, dont un vers le relatif ou vers IV : la mélodie peut rester simple, l\'harmonie avance.', tip:'Improvisez un tour en notes seules, puis un tour en octaves.', w:{ 'v:m7':['SD','v mineur : ii d\'un ii–V qui mène à IV.'], 'I:7':['sec','I7 : dominante de IV.'], 'bVII:9':['EMP','bVII9 « backdoor » : dominante détournée qui résout sur I.'] },
        open:[ p('I:maj7 | vi:m7 | ii:m7 | V:9','anatole'), p('ii:m7 | V:9 | I:maj7 | I:maj7','ii–V–I'), p('I:maj7 | v:m7 I:7 | IV:maj7 | bVII:9','ii–V vers IV puis backdoor') ],
        mid:[ p('iii:m7 | VI:7 | ii:m7 | V:9','iii–VI–ii–V') ],
        end:[ p('ii:m7 | V:13 | I:6/9 | V:7#9','ii–V–I et relance'), p('iii:m7 VI:7b9 | ii:m7 V:9 | I:maj7 | I:maj7','turnaround serré') ] },
      { name:'Blues jazz mineur', mode:'minor', weight:2, why:'Le blues mineur au son feutré : i, iv et un ii–V–i, avec de la place pour les octaves.', tip:'Répétez la même phrase sur i puis sur iv : seule la tierce change.', w:{},
        open:[ p('i:m7 | iv:m7 | i:m7 | i:m7','quick change'), p('i:m7 | i:m7 | iv:m7 | i:m7','réponse sur iv') ],
        end:[ p('ii:m7b5 | V:7b9 | i:m7 | V:7b9','ii–V–i'), p('bVI:9 | V:7#9 | i:m7 | i:m7','bVI9–V–i') ] } ],
    pats:[ pat('Accords au pouce', 'deb', 'D - D - D - D -', 'Caressez les cordes avec le côté du pouce.', true), pat('Charleston feutré', 'int', 'T - - T - - - -', 'Deux accords par mesure, le reste est silence.', true) ],
    exo:{ name:'Jouer en octaves', lvl:'int', pool:'grid', t:'3', oct:true, a:'0 . 1 0 . -1 . .', b:'0 . . -1 0 . . .',
      why:'La même note doublée à l\'octave épaissit la mélodie sans charger l\'harmonie.', how:'Index et auriculaire tiennent l\'octave, l\'index étouffe la corde du milieu. Attaquez avec le pouce.' } },

  { id:'metheny', name:'Pat Metheny', fam:'Jazz et swing', guitar:'lespaul', style:'bossa', bpm:132, keys:{ major:[2,7,9,0], minor:[9,2,11] },
    traits:['Des lignes liées et fluides, jouées en croches égales plutôt que swinguées.', 'Une harmonie ouverte entre jazz et folk américain : triades majeures, lydien, accords qui changent de tonalité en douceur.', 'Des mélodies qu\'on peut chanter, même sur des accords compliqués.', 'Des approches chromatiques qui glissent vers les notes de l\'accord.'],
    sound:'Guitare demi-caisse, micro manche, tonalité très fermée, un léger retard et de la réverbe pour élargir.', listen:'« Bright Size Life », « James »',
    scales:['lydian','ionian','dorian','mixolydian'],
    kits:[
      { name:'Jazz des grands espaces', mode:'major', weight:4, why:'Des couleurs majeures empruntées (bVII, bVI) glissent autour de la tonique : on change de paysage sans dominante appuyée, comme sur une route américaine.', tip:'Sur bVII et bVI, jouez lydien : la #4 garde la lumière.', w:{ 'bVII:maj7':['EMP','bVIImaj7 : majeur un ton sous la tonique, couleur lydienne et large.'], 'bVI:maj7':['EMP','bVImaj7 : emprunt au mineur, le paysage change d\'un coup.'], 'V:7sus4':['D','V7sus4 : dominante sans tierce, tension toute douce.'] },
        open:[ p('I:maj7 | bVII:maj7 | IV:maj7 | I:maj7','détour par bVII'), p('I:maj7 | bVI:maj7 | bVII:maj7 | I:maj7','trois majeurs qui glissent'), p('I:add9 | V:7sus4 | IV:maj7 | IV:maj7#11','folk puis lydien') ],
        mid:[ p('ii:m9 | iii:m7 | IV:maj7 | V:7sus4','montée par degrés') ],
        end:[ p('ii:m9 | V:7sus4 | I:maj9 | I:maj9','ii–Vsus–I'), p('IV:maj7 | iii:m7 | ii:m9 | I:add9','descente par degrés'), p('bVI:maj7 | bVII:maj7 | I:add9 | I:add9','cadence lumineuse') ] },
      { name:'Mineur au groove égal', mode:'minor', scale:'dorian', weight:2, why:'Un long vamp dorien, puis des accords majeurs qui s\'éloignent d\'une tierce : tension et rêve sans quitter le centre.', tip:'Construisez une seule longue phrase sur huit mesures.', w:{ 'IV:7':['MOD','IV7 : la 6te majeure du dorien.'] },
        open:[ p('i:m9 | i:m9 | IV:7 | IV:7','vamp dorien étiré'), p('i:m9 | bIII:maj7 | IV:7 | i:m9','échappée vers bIII') ],
        end:[ p('bIII:maj7 | IV:7 | i:m9 | i:m9','retour dorien'), p('bVII:maj7 | IV:7 | i:m9 | i:m9','bVII–IV–i') ] } ],
    pats:[ pat('Accords étalés', 'deb', 'T - - - T - - -', 'Deux accords par mesure, très liés.'), pat('Croches égales', 'int', 'B - T - - T - T', 'Aucun swing : les croches sont régulières, l\'accent se déplace.') ],
    exo:{ name:'Ligne liée vers la tierce', lvl:'adv', pool:'grid', t:'3', a:'0 1 2 1 0 -1 > <', b:'0 2 1 0 -1 0 > <',
      why:'Les deux dernières croches encadrent la tierce de l\'accord suivant : la ligne traverse les accords sans couture.', how:'Attaquez une note sur deux et liez l\'autre. Croches strictement égales, sans swing.' } },

  // ------------------------------------------------------------------ FINGERSTYLE
  { id:'chet', name:'Chet Atkins', fam:'Fingerstyle', guitar:'acoustic', style:'country', bpm:112, keys:{ major:[4,9,0,7] },
    traits:['Le pouce alterne les basses, étouffées par la paume, comme un contrebassiste.', 'L\'index et le majeur jouent la mélodie par-dessus.', 'Une harmonie venue du jazz : sixtes, neuvièmes, diminués.', 'Des mélodies toujours claires, même quand la main droite travaille beaucoup.'],
    sound:'Onglet de pouce, basses étouffées près du chevalet, aigus laissés libres. À essayer aussi sur une électrique au son clair.', listen:'« Mister Sandman »',
    scales:['penta','ionian','bluesMaj'],
    kits:[
      { name:'Country élégant', mode:'major', weight:4, why:'La country rencontre le jazz : une chaîne de dominantes (III7–VI7–II7–V7) et des diminués de passage sous une mélodie simple.', tip:'Mettez le pouce en pilote automatique avant d\'ajouter la moindre mélodie.', w:{},
        open:[ p('I:6 | III:7 | VI:7 | II:7','longue chaîne de dominantes'), p('I: | I:7 | IV: | iv:m6','IV puis iv mineur'), p('I: | vi:m | II:7 | V:7','départ par vi'), p('I: | #i:dim7 | ii:m7 | V:7','diminué de passage',1) ],
        end:[ p('II:7 | V:7 | I:6 | V:7','fin de chaîne et relance'), p('IV: | I: | V:7 | I:','conclusion country'), p('I: VI:7 | II:7 V:7 | I: | I:','turnaround rapide') ] } ],
    pats:[ pat('Pouce alterné', 'deb', 'B - A - B - A -', 'Paume posée légèrement près du chevalet : basses courtes.'), pat('Picking alterné', 'int', 'P - A 1 B 2 A 1', 'Basse sur chaque temps, mélodie entre les basses.'), pat('Picking syncopé', 'adv', 'P - 2 - A 1 - 2 B 1 - 2 A - 1 -', 'La mélodie anticipe, le pouce ne bouge pas.') ],
    exo:{ name:'Mélodie sur basse alternée', lvl:'int', pool:'shape', t:'top', a:'0 . . -1 . 0 . -1', b:'0 . -1 . -2 . . .', bass:'B . A . B . A .',
      why:'L\'indépendance du pouce est la clé de ce style. La mélodie tombe entre les basses.', how:'Pouce seul pendant une minute, puis une note de mélodie, puis deux. Étouffez les basses, laissez sonner les aigus.' } },

  { id:'tommy', name:'Tommy Emmanuel', fam:'Fingerstyle', guitar:'acoustic', style:'fingerstyle', bpm:120, keys:{ major:[0,7,2,9], minor:[9,4] },
    traits:['Un groupe entier sur une seule guitare : basse, accords, mélodie et percussions.', 'Le picking hérité de Chet Atkins et Merle Travis, joué avec beaucoup d\'énergie.', 'Des cascades d\'harmoniques mêlées aux notes normales.', 'Des nuances extrêmes, du murmure à la frappe.'],
    sound:'Acoustique folk, onglet de pouce, attaque ferme. La caisse sert aussi de percussion.', listen:'« Classical Gas » (sa version), « Angelina »',
    scales:['penta','ionian','pentaMin'],
    kits:[
      { name:'Picking lumineux', mode:'major', weight:4, why:'Des accords ouverts qui gardent des notes communes, une basse qui marche entre eux et une dominante secondaire pour l\'élan.', tip:'Faites entendre trois niveaux : mélodie forte, basse moyenne, accords doux.', w:{ 'bVII:':['EMP','bVII : emprunt mixolydien, coup de lumière folk-rock.'] },
        open:[ p('I: | V: | vi:m | IV:','basse descendante'), p('I: | III:7 | vi:m | II:7','dominantes secondaires'), p('I: | IV: | bVII: | IV:','couleur mixolydienne'), p('I:add9 | vi:m7 | IV:maj7 | V:sus4','version ballade') ],
        end:[ p('IV: | V: | I: | I:','cadence franche'), p('ii:m | V:7 | I: VI:7 | II:7 V:7','fin ragtime'), p('IV: | iv:m | I: | V:7','iv mineur avant de conclure') ] } ],
    pats:[ pat('Basse alternée et mélodie', 'deb', 'P - A - B 1 A -', 'Le pouce marque les quatre temps.'), pat('Travis énergique', 'int', 'P 2 A 1 B 2 A 1', 'Chaque croche est jouée : pouce, doigt, pouce, doigt.'), pat('Picking et percussion', 'adv', 'P - 2 1 X - 1 2 B - 1 2 X - 2 1', 'Frappe de la main droite sur 2 et 4 sans arrêter l\'arpège.') ],
    exo:{ name:'Trois voix à la fois', lvl:'adv', pool:'shape', t:'top', a:'0 -1 -2 -1 0 -1 -2 -1', b:'0 . -1 -2 . -1 0 .', bass:'B . A . B . A .',
      why:'Basse, remplissage et mélodie se partagent quatre doigts : l\'oreille doit entendre trois musiciens.', how:'Appuyez la note la plus aiguë, allégez toutes les autres. Travaillez à 60 BPM.' } },

  { id:'igusa', name:'Seiji Igusa', fam:'Fingerstyle', guitar:'acoustic', style:'fingerstyle', bpm:92, keys:{ major:[2,7,0,4], minor:[11,4] },
    traits:['Un fingerpicking très précis, mêlé de tapping et de percussions sur la caisse.', 'Une enfance bercée par les cantiques et le gospel : des accords riches et des cadences douces.', 'Une touche R&B dans le fingerstyle.', 'Le goût de l\'expérience, jusqu\'à jouer d\'une guitare sans manche.'],
    sound:'Acoustique folk claire. Frappez la caisse du poignet (grave) et du bout des doigts (aigu).', listen:'« Sunflower »',
    scales:['penta','ionian','dorian'],
    kits:[
      { name:'Fingerstyle gospel et R&B', mode:'major', weight:4, why:'Des cadences de cantique (IV–I, IV–iv–I) habillées d\'accords de septième et de neuvième R&B.', tip:'Jouez d\'abord la grille comme un choral, accord par accord, avant d\'ajouter les percussions.', w:{ 'iv:m6':['EMP','iv mineur 6 : la larme du gospel avant le retour sur I.'], 'III:7':['sec','III7 : dominante de vi, montée gospel.'], '#iv:dim7':['pass','Diminué de passage entre IV et V : basse chromatique d\'église.'] },
        open:[ p('I:add9 | iii:m7 | IV:maj7 | V:sus4','montée claire'), p('IV:maj9 | iii:m7 | ii:m7 | I:add9','descente par degrés'), p('I:add9 | III:7 | vi:m7 | IV:maj7','III7 vers vi') ],
        end:[ p('IV:maj7 | iv:m6 | I:add9 | I:add9','IV–iv–I'), p('IV:maj7 | #iv:dim7 | V:sus4 | I:add9','basse chromatique',1), p('ii:m9 | V:7sus4 | I:maj7 | I:add9','ii–V suspendu') ] } ],
    pats:[ pat('Arpège et tapes', 'deb', 'B 2 X 1 B 2 X 1', 'Une tape sur les cordes aux temps 2 et 4, sans casser l\'arpège.'), pat('Groove R&B au picking', 'int', 'B - 2 1 X - 1 - B - 1 2 X - 2 1', 'Pensez basse, caisse claire et clavier.') ],
    exo:{ name:'Arpège percussif', lvl:'int', pool:'shape', t:'top', a:'0 . . -1 -2 . . -1', b:'0 . . -1 . 0 -1 .', bass:'B . . . A . . .',
      why:'Les silences de cette phrase sont faits pour accueillir des percussions : la mélodie doit tenir toute seule d\'abord.', how:'Ensuite, tapez la caisse sur les temps 2 et 4. Main droite souple, jamais de coup sec sur la table.' } },

  // ------------------------------------------------------------------ GROOVES ET MUSIQUES DU MONDE
  { id:'nile', name:'Nile Rodgers', fam:'Grooves et musiques du monde', guitar:'strat', style:'funk', bpm:112, keys:{ minor:[9,4,11,2], major:[9,4] },
    traits:['La main droite ne s\'arrête jamais : des doubles croches, dont beaucoup étouffées.', 'De petits accords de trois notes sur les cordes aiguës.', 'Des accords de 7e, 9e et 11e qui glissent par petits déplacements.', 'La guitare est un instrument de percussion.'],
    sound:'Son clair, micro manche ou combiné, médiator fin. Jouez avec les seules cordes aiguës.', listen:'« Le Freak », « Good Times » (Chic)',
    scales:['dorian','pentaMin','mixolydian'],
    kits:[
      { name:'Disco-funk', mode:'minor', scale:'dorian', weight:4, why:'Un vamp dorien ou une descente de septièmes : peu d\'accords, mais chacun est renouvelé par ses renversements.', tip:'Cherchez deux positions pour chaque accord et passez de l\'une à l\'autre en rythme.', w:{ 'IV:7':['MOD','IV7 : la couleur dorienne, moteur du disco-funk.'], 'IV:9':['MOD','IV9 : la couleur dorienne, moteur du disco-funk.'], 'bVII:maj7':['MOD','bVIImaj7 : appui clair avant de repartir.'], 'bIII:maj7':['MOD','bIIImaj7 : relatif majeur, touche soul.'], 'v:m7':['MOD','v mineur : dominante douce.'] },
        open:[ p('i:m7 | i:m7 | IV:9 | IV:9','vamp de deux mesures'), p('i:m7 | v:m7 | i:m7 | IV:9','v mineur en appui'), p('i:m7 | bIII:maj7 | bVII:maj7 | IV:9','tour complet') ],
        end:[ p('i:m7 | IV:9 | bVII:maj7 | IV:9','relance par bVII'), p('ii:m7 | v:m7 | i:m7 | i:m7','retour soul'), p('i:m7 IV:9 | i:m7 IV:9 | bVII:maj7 | v:m7','accords deux fois plus rapides') ] } ],
    pats:[ pat('Cocotte simple', 'deb', 'D X D X D X D X', 'Un accord, un étouffé : relâchez la main gauche sans quitter les cordes.'), pat('Cocotte disco', 'int', 'X X D X X U X X D X U X X U D X', 'Aller-retour permanent. Seule la main gauche décide de ce qui sonne.'), pat('Cocotte et notes', 'adv', 'D X X 1 X 2 D X X U X 1 D X 2 1', 'Des notes seules glissées entre les accords.') ],
    exo:{ name:'Petites doubles notes funk', lvl:'int', pool:'chord5', t:'3', steps:16, a:'0&2 . . 0&2 . . 1&2 . . . 0&2 . . . . .', b:'. . 0&2 . . 1&2 . . 0&2 . . . 0 . -1 .',
      why:'Deux notes seulement, mais un placement irréprochable : c\'est le rythme qu\'on entend.', how:'Remplissez tous les silences avec des étouffés. Enregistrez-vous et vérifiez la régularité.' } },

  { id:'gilberto', name:'João Gilberto', fam:'Grooves et musiques du monde', guitar:'nylon', style:'bossa', bpm:128, keys:{ major:[2,0,7,5], minor:[9,2,4] },
    traits:['Le pouce garde une pulsation régulière, comme un tambour de samba.', 'Les accords anticipent ou retardent, jamais au même endroit.', 'Des accords de 6e, 9e et 13e, reliés par une basse chromatique.', 'Tout est doux : la guitare et la voix sont au même niveau.'],
    sound:'Guitare classique, attaque de la pulpe, volume très faible et régulier.', listen:'« Chega de Saudade »',
    scales:['ionian','lydian','dorian','melMin'],
    kits:[
      { name:'Bossa majeure', mode:'major', weight:4, why:'Des ii–V qui glissent par demi-tons : diminués de passage et substitutions tritoniques font descendre la basse chromatiquement.', tip:'Gardez les accords pincés tous à la même force : aucun ne doit dépasser.', w:{ 'bII:7':['tri','Substitution tritonique du V7 : la basse descend d\'un demi-ton vers I.'], 'biii:dim7':['pass','Diminué de passage entre iii et ii : basse chromatique.'], 'iv:m6':['EMP','iv mineur 6 : la saudade avant le retour sur I.'] },
        open:[ p('I:6/9 | I:6/9 | II:9 | II:9','II9 longuement tenu'), p('I:maj7 | biii:dim7 | ii:m7 | V:7b9','basse chromatique',1), p('I:6/9 | iii:m7 | ii:m7 | V:9','descente simple') ],
        mid:[ p('IV:maj7 | iv:m6 | iii:m7 | VI:7b9','IV–iv puis retour') ],
        end:[ p('ii:m9 | bII:7 | I:6/9 | I:6/9','substitution tritonique'), p('ii:m7 | V:13 | I:maj7 | V:7b9','ii–V–I et relance'), p('IV:maj7 | iv:m6 | I:6/9 | I:6/9','cadence mineure empruntée') ] },
      { name:'Bossa mineure', mode:'minor', weight:2, why:'Le mineur de la bossa : i6, un diminué ou un ii° pour relancer, jamais de grand effet.', tip:'Chantonnez la note la plus haute de chaque accord : c\'est une mélodie.', w:{},
        open:[ p('i:m6 | i:m6 | ii:m7b5 | V:7b9','cadence mineure'), p('i:m7 | bVI:maj7 | ii:m7b5 | V:7b9','détour par bVI') ],
        end:[ p('iv:m7 | bVII:9 | bIII:maj7 | V:7b9','vers le relatif majeur'), p('ii:m7b5 | V:7b9 | i:m6 | i:m6','ii–V–i') ] } ],
    pats:[ pat('Pouce régulier', 'deb', 'BT - B T B - BT -', 'Pouce sur chaque temps, doigts autour.'), pat('Batida', 'int', 'BT - - T B - T - B - T - BT - T -', 'Le pouce ne suit jamais les doigts : travaillez-les séparément.') ],
    exo:{ name:'Voix intérieure et basse', lvl:'int', pool:'shape', t:'top', a:'0&-1 . . 0&-1 . . 0&-1 .', b:'. 0&-1 . . 0&-1 . . .', bass:'B . B . B . B .',
      why:'La syncope des doigts sur le pouce régulier est tout le secret de la bossa.', how:'Comptez à voix haute les quatre temps du pouce. Jouez aussi doucement que possible.' } },

  { id:'paco', name:'Paco de Lucía', fam:'Grooves et musiques du monde', guitar:'nylon', style:'flamenco', bpm:108, keys:{ major:[4,9,11], minor:[9,4,2] },
    traits:['Des gammes au picado : index et majeur alternés, attaque butée, vitesse impressionnante.', 'Des rasgueados qui transforment l\'accord en roulement.', 'La couleur phrygienne et la descente andalouse.', 'Des harmonies empruntées au jazz, sans perdre le compás.'],
    sound:'Guitare flamenca ou classique, attaque près du chevalet, golpes sur la table.', listen:'« Entre dos aguas »',
    scales:['phrygDom','phrygian','harmMin','aeolian'], kits: PHRASES.flamenco.slice(0, 2),
    pats:[ pat('Rumba et golpe', 'deb', 'D - X D - U X U', 'Le golpe (X) frappe la table sur les temps 2 et 4.'), pat('Pouce et rasgueado', 'int', 'B - A - B - 3 2 D U D U D - X -', 'Le pouce raconte, le rasgueado répond.') ],
    exo:{ name:'Descente au picado', lvl:'adv', pool:'grid', t:'R', steps:16, a:'0 1 2 3 4 5 6 5 4 3 2 1 0 . . .', b:'3 2 1 2 1 0 1 0 -1 0 . . . . . .',
      why:'La gamme monte, redescend et s\'arrête net sur l\'accord : l\'arrêt compte autant que la vitesse.', how:'Index et majeur strictement alternés, sans médiator. Chaque doigt vient se poser sur la corde voisine.' } },

  { id:'farka', name:'Ali Farka Touré', fam:'Grooves et musiques du monde', guitar:'acoustic', style:'afro', bpm:92, keys:{ minor:[7,9,4,2] },
    traits:['Un motif court qui tourne longtemps, avec de minuscules variations.', 'Pouce et index seulement, avec un balancement très stable.', 'Une basse qui reste comme un bourdon sous la pentatonique.', 'Des traditions du nord du Mali que beaucoup rapprochent du blues.'],
    sound:'Acoustique ou électrique claire. Il utilisait aussi des accordages proches de l\'accord ouvert ; ici, tout est en accordage standard.', listen:'« Ai Du » (avec Ry Cooder)',
    scales:['pentaMin','dorian','aeolian'], kits:[ PHRASES.afro[2] ],
    pats:[ pat('Bourdon et index', 'deb', 'B - 1 - B 2 1 -', 'Pouce sur la même basse, index sur deux cordes.'), pat('Boucle du fleuve', 'int', 'B 2 1 2 B 1 2 1', 'Aucune note plus forte que l\'autre : cherchez la transe.') ],
    exo:{ name:'La boucle et sa variation', lvl:'deb', pool:'chord5', t:'R', a:'0 . 1 0 . -1 0 .', b:'0 . 1 2 . 1 0 .',
      why:'La deuxième mesure ne change qu\'un détail. C\'est ce détail que l\'oreille attend.', how:'Tournez au moins deux minutes sans vous arrêter, en battant du pied.' } },

  { id:'marley', name:'Bob Marley', fam:'Grooves et musiques du monde', guitar:'strat', style:'reggae', bpm:76, keys:{ major:[9,2,7,4], minor:[11,9,4] },
    traits:['Le skank : des accords très courts à contretemps.', 'Trois ou quatre accords simples pour porter la chanson.', 'La basse chante, la guitare fait office de charleston.', 'Un tempo posé qui ne presse jamais.'],
    sound:'Son clair et sec, micro manche, médiator souple.', listen:'« Three Little Birds », « No Woman, No Cry »',
    scales:['penta','ionian','pentaMin'],
    kits:[
      { name:'Reggae majeur', mode:'major', weight:4, why:'I, IV et V, avec parfois vi : l\'harmonie d\'une chanson populaire, transformée par le contretemps.', tip:'Tapez le temps du pied et ne jouez jamais dessus.', w:{},
        open:[ p('I: | I: | IV: | I:','couplet simple'), p('I: | V: | vi:m | IV:','basse descendante'), p('I: | IV: | I: | V:','question et réponse') ],
        end:[ p('IV: | V: | I: | I:','IV–V–I'), p('I: | IV: | V: | IV:','boucle ouverte'), p('IV: I: | V: | I: | I:','réponse rapide') ] },
      { name:'Reggae mineur', mode:'minor', weight:2, why:'Deux ou trois accords mineurs, sans dominante majeure : la tension vient du groove.', tip:'Laissez la basse remplir l\'espace.', w:{},
        open:[ p('i:m | i:m | iv:m | i:m','deux accords mineurs'), p('i:m | bVII: | i:m | bVII:','balancement') ],
        end:[ p('bVI: | bVII: | i:m | i:m','cadence éolienne'), p('iv:m | v:m | i:m | i:m','accords mineurs seulement') ] } ],
    pats:[ pat('Skank', 'deb', '- - T - - - T -', 'Un coup sec sur 2 et 4, puis relâchez.'), pat('Skank doublé', 'int', '- X T - - X T U', 'Un étouffé juste avant l\'accord pour lancer le geste.') ],
    exo:{ name:'Doubles notes à contretemps', lvl:'deb', pool:'chord5', t:'3', a:'. 0&2 . 0&2 . 1&2 . 0&2', b:'. 0&2 . 0 . -1 . .',
      why:'Tout tombe entre les temps : l\'exercice installe le contretemps dans le corps.', how:'Battez les temps du pied, jouez toujours pied levé.' } }
];

// Identifiants des rythmiques (« django-1 »…), pour les retrouver dans un favori
for (const a of LIST) a.pats.forEach((x, i) => { x.id = `${a.id}-${i + 1}`; });

export const ARTISTS = Object.fromEntries(LIST.map(a => [a.id, a]));
export const artistName = id => ARTISTS[id]?.name || '';
const LV = { deb:0, int:1, adv:2 };
export const artistPatterns = (id, level) => ARTISTS[id].pats.filter(x => LV[x.lvl] <= LV[level]);
export const allArtistPatterns = LIST.flatMap(a => a.pats);
