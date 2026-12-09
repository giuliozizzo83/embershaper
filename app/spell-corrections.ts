import type { Spell } from "./data";

// Corrections for records whose source extraction lacked a complete stat block.
export const spellCorrections:Record<string,Partial<Spell>>={
  "Dardo Tracciante":{
    school:"Invocazione",casting:"1 azione",range:"36 metri",duration:"1 round",concentration:false,ritual:false,
    text:"Effettui un attacco a distanza con incantesimo. Se colpisci, il bersaglio subisce 4d6 danni radiosi e il successivo attacco contro di lui prima della fine del tuo prossimo turno dispone di vantaggio. I danni aumentano di 1d6 per ogni slot sopra il 1°."
  }
};
