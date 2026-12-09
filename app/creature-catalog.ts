export type CreatureKind = "Forma selvatica" | "Famiglio" | "Compagno animale";
export type CreatureAbilities = { str:number; dex:number; con:number; int:number; wis:number; cha:number };

export type CreatureTemplate = {
  id:string;
  name:string;
  kinds:CreatureKind[];
  size:string;
  creatureType:string;
  cr:string;
  ac:string;
  hp:string;
  speed:string;
  abilities:CreatureAbilities;
  skills:string;
  senses:string;
  traits:string;
  actions:string;
  notes:string;
  swim?:boolean;
  fly?:boolean;
  source:string;
};

const wild:CreatureKind="Forma selvatica";
const familiar:CreatureKind="Famiglio";
const companion:CreatureKind="Compagno animale";

export const creatureCatalog:CreatureTemplate[] = [
  {id:"cat",name:"Gatto",kinds:[wild,familiar,companion],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"12",hp:"2",speed:"12 m · scalare 9 m",abilities:{str:3,dex:15,con:10,int:3,wis:12,cha:7},skills:"Percezione +3, Furtività +4",senses:"Percezione passiva 13",traits:"Olfatto Acuto: vantaggio alle prove di Saggezza (Percezione) basate sull’olfatto.",actions:"Artigli: +0 al tiro per colpire, portata 1,5 m, 1 danno tagliente.",notes:"",source:"SRD 5.1"},
  {id:"bat",name:"Pipistrello",kinds:[wild,familiar],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"12",hp:"1",speed:"1,5 m · volare 9 m",abilities:{str:2,dex:15,con:8,int:2,wis:12,cha:4},skills:"",senses:"Vista cieca 18 m, Percezione passiva 11",traits:"Ecolocalizzazione; Udito Acuto.",actions:"Morso: +0 al tiro per colpire, portata 1,5 m, 1 danno perforante.",notes:"",fly:true,source:"SRD 5.1"},
  {id:"owl",name:"Gufo",kinds:[wild,familiar,companion],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"11",hp:"1",speed:"1,5 m · volare 18 m",abilities:{str:3,dex:13,con:8,int:2,wis:12,cha:7},skills:"Percezione +3, Furtività +3",senses:"Scurovisione 36 m, Percezione passiva 13",traits:"Sorvolare; Udito e Vista Acuti.",actions:"Artigli: +3 al tiro per colpire, portata 1,5 m, 1 danno tagliente.",notes:"",fly:true,source:"SRD 5.1"},
  {id:"raven",name:"Corvo",kinds:[wild,familiar],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"12",hp:"1",speed:"3 m · volare 15 m",abilities:{str:2,dex:14,con:8,int:2,wis:12,cha:6},skills:"Percezione +3",senses:"Percezione passiva 13",traits:"Mimetismo: imita suoni semplici e voci udite.",actions:"Becco: +4 al tiro per colpire, portata 1,5 m, 1 danno perforante.",notes:"",fly:true,source:"SRD 5.1"},
  {id:"rat",name:"Topo",kinds:[wild,familiar],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"10",hp:"1",speed:"6 m",abilities:{str:2,dex:11,con:9,int:2,wis:10,cha:4},skills:"",senses:"Scurovisione 9 m, Percezione passiva 10",traits:"Olfatto Acuto.",actions:"Morso: +0 al tiro per colpire, portata 1,5 m, 1 danno perforante.",notes:"",source:"SRD 5.1"},
  {id:"weasel",name:"Donnola",kinds:[wild,familiar],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"13",hp:"1",speed:"9 m",abilities:{str:3,dex:16,con:8,int:2,wis:12,cha:3},skills:"Percezione +3, Furtività +5",senses:"Percezione passiva 13",traits:"Udito e Olfatto Acuti.",actions:"Morso: +5 al tiro per colpire, portata 1,5 m, 1 danno perforante.",notes:"",source:"SRD 5.1"},
  {id:"frog",name:"Rana",kinds:[wild,familiar],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"11",hp:"1",speed:"6 m · nuotare 6 m",abilities:{str:1,dex:13,con:8,int:1,wis:8,cha:3},skills:"Percezione +1, Furtività +3",senses:"Scurovisione 9 m, Percezione passiva 11",traits:"Anfibio; Salto da Fermo.",actions:"Nessun attacco.",notes:"",swim:true,source:"SRD 5.1"},
  {id:"crab",name:"Granchio",kinds:[wild,familiar],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"11",hp:"2",speed:"6 m · nuotare 6 m",abilities:{str:2,dex:11,con:10,int:1,wis:8,cha:2},skills:"Furtività +2",senses:"Vista cieca 9 m, Percezione passiva 9",traits:"Anfibio.",actions:"Chela: +0 al tiro per colpire, portata 1,5 m, 1 danno contundente.",notes:"",swim:true,source:"SRD 5.1"},
  {id:"lizard",name:"Lucertola",kinds:[wild,familiar],size:"Minuscola",creatureType:"Bestia",cr:"0",ac:"10",hp:"2",speed:"6 m · scalare 6 m",abilities:{str:2,dex:11,con:10,int:1,wis:8,cha:3},skills:"",senses:"Scurovisione 9 m, Percezione passiva 9",traits:"",actions:"Morso: +0 al tiro per colpire, portata 1,5 m, 1 danno perforante.",notes:"",source:"SRD 5.1"},
  {id:"poisonous-snake",name:"Serpente velenoso",kinds:[wild,familiar],size:"Minuscola",creatureType:"Bestia",cr:"1/8",ac:"13",hp:"2",speed:"9 m · nuotare 9 m",abilities:{str:2,dex:16,con:11,int:1,wis:10,cha:3},skills:"",senses:"Vista cieca 3 m, Percezione passiva 10",traits:"",actions:"Morso: +5 al tiro per colpire, 1 danno perforante più 2d4 danni da veleno (TS COS CD 10, metà veleno se superato).",notes:"",swim:true,source:"SRD 5.1"},
  {id:"mastiff",name:"Mastino",kinds:[wild,companion],size:"Media",creatureType:"Bestia",cr:"1/8",ac:"12",hp:"5",speed:"12 m",abilities:{str:13,dex:14,con:12,int:3,wis:12,cha:7},skills:"Percezione +3",senses:"Percezione passiva 13",traits:"Udito e Olfatto Acuti.",actions:"Morso: +3 al tiro per colpire, 1d6+1 perforanti. Il bersaglio deve superare un TS FOR CD 11 o cadere prono.",notes:"",source:"SRD 5.1"},
  {id:"wolf",name:"Lupo",kinds:[wild,companion],size:"Media",creatureType:"Bestia",cr:"1/4",ac:"13",hp:"11",speed:"12 m",abilities:{str:12,dex:15,con:12,int:3,wis:12,cha:6},skills:"Percezione +3, Furtività +4",senses:"Percezione passiva 13",traits:"Udito e Olfatto Acuti; Tattiche di Branco.",actions:"Morso: +4 al tiro per colpire, 2d4+2 perforanti. Il bersaglio deve superare un TS FOR CD 11 o cadere prono.",notes:"",source:"SRD 5.1"},
  {id:"giant-badger",name:"Tasso gigante",kinds:[wild,companion],size:"Media",creatureType:"Bestia",cr:"1/4",ac:"10",hp:"13",speed:"9 m · scavare 3 m",abilities:{str:13,dex:10,con:15,int:2,wis:12,cha:5},skills:"",senses:"Scurovisione 9 m, Percezione passiva 11",traits:"Olfatto Acuto.",actions:"Multiattacco: un morso e un attacco con gli artigli. Morso +3, 1d6+1 perforanti; Artigli +3, 2d4+1 taglienti.",notes:"",source:"SRD 5.1"},
  {id:"panther",name:"Pantera",kinds:[wild,companion],size:"Media",creatureType:"Bestia",cr:"1/4",ac:"12",hp:"13",speed:"15 m · scalare 12 m",abilities:{str:14,dex:15,con:10,int:3,wis:14,cha:7},skills:"Percezione +4, Furtività +6",senses:"Percezione passiva 14",traits:"Olfatto Acuto; Balzo.",actions:"Morso: +4, 1d6+2 perforanti. Artigli: +4, 1d4+2 taglienti.",notes:"",source:"SRD 5.1"},
  {id:"giant-poisonous-snake",name:"Serpente velenoso gigante",kinds:[wild,companion],size:"Media",creatureType:"Bestia",cr:"1/4",ac:"14",hp:"11",speed:"9 m · nuotare 9 m",abilities:{str:10,dex:18,con:13,int:2,wis:10,cha:3},skills:"Percezione +2",senses:"Vista cieca 3 m, Percezione passiva 12",traits:"",actions:"Morso: +6 al tiro per colpire, 1d4+4 perforanti più 3d6 veleno (TS COS CD 11, metà veleno se superato).",notes:"",swim:true,source:"SRD 5.1"},
  {id:"crocodile",name:"Coccodrillo",kinds:[wild],size:"Grande",creatureType:"Bestia",cr:"1/2",ac:"12",hp:"19",speed:"6 m · nuotare 9 m",abilities:{str:15,dex:10,con:13,int:2,wis:10,cha:5},skills:"Furtività +2",senses:"Percezione passiva 10",traits:"Trattenere il Respiro.",actions:"Morso: +4 al tiro per colpire, 1d10+2 perforanti; il bersaglio è afferrato (CD 12 per liberarsi).",notes:"",swim:true,source:"SRD 5.1"},
  {id:"dire-wolf",name:"Lupo crudele",kinds:[wild],size:"Grande",creatureType:"Bestia",cr:"1",ac:"14",hp:"37",speed:"15 m",abilities:{str:17,dex:15,con:15,int:3,wis:12,cha:7},skills:"Percezione +3, Furtività +4",senses:"Percezione passiva 13",traits:"Udito e Olfatto Acuti; Tattiche di Branco.",actions:"Morso: +5 al tiro per colpire, 2d6+3 perforanti. Il bersaglio deve superare un TS FOR CD 13 o cadere prono.",notes:"",source:"SRD 5.1"},
  {id:"brown-bear",name:"Orso bruno",kinds:[wild],size:"Grande",creatureType:"Bestia",cr:"1",ac:"11",hp:"34",speed:"12 m · scalare 9 m",abilities:{str:19,dex:10,con:16,int:2,wis:13,cha:7},skills:"Percezione +3",senses:"Percezione passiva 13",traits:"Olfatto Acuto.",actions:"Multiattacco: un morso e un attacco con gli artigli. Morso +5, 1d8+4 perforanti; Artigli +5, 2d6+4 taglienti.",notes:"",source:"SRD 5.1"},
  {id:"giant-spider",name:"Ragno gigante",kinds:[wild],size:"Grande",creatureType:"Bestia",cr:"1",ac:"14",hp:"26",speed:"9 m · scalare 9 m",abilities:{str:14,dex:16,con:12,int:2,wis:11,cha:4},skills:"Furtività +7",senses:"Vista cieca 3 m, Scurovisione 18 m, Percezione passiva 10",traits:"Movimenti del Ragno; Percezione della Ragnatela; Camminare sulle Ragnatele.",actions:"Morso: +5, 1d8+3 perforanti più veleno. Ragnatela: +5, gittata 9/18 m, bersaglio trattenuto.",notes:"",source:"SRD 5.1"},
  {id:"giant-eagle",name:"Aquila gigante",kinds:[wild],size:"Grande",creatureType:"Bestia",cr:"1",ac:"13",hp:"26",speed:"3 m · volare 24 m",abilities:{str:16,dex:17,con:13,int:8,wis:14,cha:10},skills:"Percezione +4",senses:"Percezione passiva 14",traits:"Vista Acuta.",actions:"Multiattacco: un attacco col becco e uno con gli artigli. Becco +5, 1d6+3 perforanti; Artigli +5, 2d6+3 taglienti.",notes:"",fly:true,source:"SRD 5.1"},
  {id:"giant-octopus",name:"Polpo gigante",kinds:[wild],size:"Grande",creatureType:"Bestia",cr:"1",ac:"11",hp:"52",speed:"3 m · nuotare 18 m",abilities:{str:17,dex:13,con:13,int:4,wis:10,cha:4},skills:"Percezione +4, Furtività +5",senses:"Scurovisione 18 m, Percezione passiva 14",traits:"Trattenere il Respiro; Mimetismo Subacqueo; Respirare Sott’Acqua.",actions:"Tentacoli: +5, 2d6+3 contundenti; bersaglio afferrato e trattenuto (CD 16). Nube d’Inchiostro sott’acqua.",notes:"",swim:true,source:"SRD 5.1"},
];

export const crNumber=(cr:string)=>cr.includes("/")?Number(cr.split("/")[0])/Number(cr.split("/")[1]):Number(cr)||0;
