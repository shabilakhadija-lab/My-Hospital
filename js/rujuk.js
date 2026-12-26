'use strict';
/* ====== RUJUKAN ====== */
const AW = {};
/* poli tujuan per kasus */
AW.TO = {"ispa":"tht","faring":"tht","gastritis":"pd","diare":"pd","urtikaria":"kulit","konj":"mata","tinea":"kulit","tth":"saraf","htn":"jantung","dm":"pd","asma":"paru","isk":"pd","otitis":"tht","varisela":"kulit","dbd":"pd","tifoid":"pd","vulnus":"bedah","anemia":"pd","acs":"jantung","pneu":"paru","appen":"bedah","rinitis":"tht","skabies":"kulit","impetigo":"kulit","dermatitis":"kulit","akne":"kulit","aftosa":"gigi","lbp":"saraf","gout":"pd","hordeolum":"mata","konstipasi":"pd","kandidiasis":"gigi","cacingan":"anak","panu":"kulit","dismenore":"obgin","bronkitis":"paru","influenza":"pd","oe":"tht","bppv":"saraf","sinusitis":"tht","morbili":"anak","zoster":"kulit","abses":"bedah","bakar":"bedah","gigit":"bedah","kejdem":"anak","oa":"ortopedi","cemas":"jiwa","anc":"obgin","fluor":"obgin","dislip":"pd","hipo":"pd","malaria":"pd","katarak":"mata","epistaksis":"tht","kolik":"urologi","fraktur":"ortopedi","tb":"paru","chf":"jantung","stroke":"saraf","anafilaksis":"pd","glaukoma":"mata"};
AW.POLI = {pd:['🫀','Penyakit Dalam'],jantung:['❤️','Jantung'],paru:['🫁','Paru'],saraf:['🧠','Saraf'],bedah:['🔪','Bedah'],ortopedi:['🦴','Tulang (Ortopedi)'],anak:['🧒','Anak'],obgin:['🤰','Kandungan'],mata:['👁️','Mata'],tht:['👂','THT'],kulit:['🖐️','Kulit'],urologi:['🚽','Urologi'],gigi:['🦷','Gigi & Mulut'],jiwa:['💬','Jiwa']};
AW.need = c => c.good.flat().includes('rujuk') || c.id === 'katarak';
AW.urgent = c => !!c.emerg || !!c.igd || ['dbd','appen','fraktur','chf','glaukoma','kolik'].includes(c.id);
