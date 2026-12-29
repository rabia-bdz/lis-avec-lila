/* LES MOTS : une ligne par image. s = les syllabes (même découpage que les pages des lettres). */
const MOTS={
abeille:{s:['a','beille']},avion:{s:['a','vion']},araignee:{l:'araignée',s:['a','rai','gnée']},alouette:{s:['a','lou','ette']},alligator:{s:['al','li','ga','tor']},
iguane:{s:['i','guane']},igloo:{s:['i','gloo']},otarie:{s:['o','ta','rie']},okapi:{s:['o','ka','pi']},urubu:{s:['u','ru','bu']},usine:{s:['u','si','ne']},
lama:{s:['la','ma']},lapin:{s:['la','pin']},lion:{s:['li','on']},libellule:{s:['li','bel','lule']},
puma:{s:['pu','ma']},panda:{s:['pan','da']},pelican:{l:'pélican',s:['pé','li','can']},perroquet:{s:['per','ro','quet']},
koala:{s:['ko','a','la']},kangourou:{s:['kan','gou','rou']},nyala:{s:['ny','a','la']},
fourmi:{s:['four','mi']},fusee:{l:'fusée',s:['fu','sée']},faucon:{s:['fau','con']},
dromadaire:{s:['dro','ma','daire']},dinosaure:{s:['di','no','saure']},dauphin:{s:['dau','phin']},
elan:{l:'élan',s:['é','lan']},elephant:{l:'éléphant',s:['é','lé','phant']},cameleon:{l:'caméléon',s:['ca','mé','lé','on']},canard:{s:['ca','nard']},
ratonlaveur:{l:'raton laveur',s:['ra','ton','la','veur'],espace:2},suricate:{s:['su','ri','cate']},souris:{s:['sou','ris']},
varan:{s:['va','ran']},vache:{s:['va','che']},vautour:{s:['vau','tour']},jaguar:{s:['ja','guar']},jument:{s:['ju','ment']},
tatou:{s:['ta','tou']},taureau:{s:['tau','reau']},yeti:{l:'yéti',s:['yé','ti']},tigre:{s:['ti','gre']},
bison:{s:['bi','son']},biche:{s:['bi','che']},baleine:{s:['ba','leine']},babouin:{s:['ba','bouin']},bebe:{l:'bébé',s:['bé','bé']},zebu:{l:'zébu',s:['zé','bu']},
gorille:{s:['go','rille']},gazelle:{s:['ga','zelle']},
mouton:{s:['mou','ton']},manchot:{s:['man','chot']},hibou:{s:['hi','bou']}
};
/* LES ÉTAPES, dans l'ordre du plan des saisons 2 à 5.
   t = [mot, numéro de la syllabe à lire (0 = la première)]
   img = image de la carte (sinon le premier mot)
   plus = syllabes en plus, seulement pour les mauvaises réponses. */
const ETAPES=[
{n:'a i o u',nom:'Les petites lettres',c:'#D97706',t:[['abeille',0],['iguane',0],['otarie',0],['urubu',0],['avion',0],['igloo',0],['okapi',0],['usine',0],['araignee',0]],plus:[]},
{n:'l',img:'lion',nom:'Le l et ses amis',c:'#4D7C0F',t:[['lama',0],['lion',0],['koala',2],['libellule',0],['lapin',0],['pelican',1]],plus:['lo']},
{n:'m',img:'puma',nom:'Le m et ses amis',c:'#DB2777',t:[['lama',1],['fourmi',1],['puma',1],['dromadaire',1]],plus:['mo']},
{n:'é',img:'elephant',nom:'Le é avec son accent',c:'#9333EA',t:[['elan',0],['elephant',1],['cameleon',1],['cameleon',2]],plus:['lu','mu']},
{n:'r s f',nom:'r, s et f',c:'#B45309',t:[['ratonlaveur',0],['suricate',0],['fusee',0],['suricate',1],['perroquet',1],['urubu',1]],plus:['sa','fa','so']},
{n:'v n j',nom:'v, n et j',c:'#0369A1',t:[['vache',0],['jaguar',0],['dinosaure',1],['jument',0],['varan',0]],plus:['vo','na','vi','jo']},
{n:'p t',img:'pelican',nom:'p et t',c:'#2563EB',t:[['tatou',0],['okapi',2],['puma',0],['yeti',1],['pelican',0],['otarie',1],['tigre',0]],plus:['pa','to','po']},
{n:'d b',nom:'d et b',c:'#0F766E',t:[['bison',0],['panda',1],['baleine',0],['dinosaure',0],['bebe',0],['zebu',1],['babouin',0]],plus:['bo','dé','do']},
{n:'c g',nom:'c et g',c:'#A16207',t:[['canard',0],['gorille',0],['gazelle',0],['cameleon',0],['alligator',2]],plus:['co','ta','do']},
{n:'ou',img:'hibou',nom:'Le son ou',c:'#C2410C',t:[['mouton',0],['hibou',1],['souris',0],['tatou',1],['kangourou',2],['alouette',1]],plus:['fou','vou']},
{n:'on an',img:'panda',nom:'Les sons on et an',c:'#BE123C',t:[['mouton',1],['panda',0],['bison',1],['manchot',0],['pelican',2],['kangourou',0],['elan',1]],plus:['pon','ran','lon']},
{n:'au in',img:'dauphin',nom:'Les sons au et in',c:'#7E22CE',t:[['taureau',0],['lapin',1],['dauphin',0],['vautour',0],['faucon',0]],plus:['lin','rau','vin']}
];
/* LES VOIX DES SYLLABES : toutes dites par Inès (snd/s_….mp3 ; é s'écrit e_ : lé = s_le_.mp3).
   Pour un nouveau mot, enregistrer les syllabes qui ne sont pas dans cette liste. */
const VOIX=['a','al','ba','bé','beille','bel','bi','bo','bou','bouin','bu','ca','can','cate','che','chot','co','con','da','daire','dé','di','do','dro','é','ette','fa','fo','fou','four','fu','ga','gloo','gnee','go','gou','gre','guane','guar','i','ja','jo','ju','la','lan','lé','leine','li','lin','lo','lon','lou','lu','lule','ma','man','mé','mi','mo','mou','mu','na','nard','ne','no','o','on','pa','pan','pé','per','phant','phin','pi','pin','po','pon','pu','quet','ra','rai','ran','ri','rille','ro','rou','ru','sa','saure','so','son','sou','su','ta','ti','to','ton','tor','tou','tour','u','va','veur','vi','vin','vion','vo','vou','yé','zé','zelle','zi'];
/* même son, même fichier */
const MEME={kan:'can',tau:'to',dau:'do',vau:'vo',rau:'ro',reau:'ro',fau:'fo',ka:'ca',ko:'co',hi:'i',rie:'ri',ris:'ri',ment:'man',si:'zi','sée':'ze_','gnée':'gnee'};
