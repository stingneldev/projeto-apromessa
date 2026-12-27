/* Clubes, ligas, copas e seleções. Divisões: Brasil 2027; Europa e Arábia 2026/27; Argentina 2026. Força e cores são estimativas do jogo.
   Formato: Nome|SIG|força|cor1|cor2  (* no início = nome feminino: "a Ponte Preta") */
const DATA = (() => {
  const P = (lg, t) => t.trim().split('\n').map(l => { let [nome, sig, lvl, c1, c2] = l.trim().split('|'); const fem = nome[0] === '*'; if (fem) nome = nome.slice(1); return { id: lg + '-' + sig, lg, nome, sig, lvl: +lvl, c1: '#' + c1, c2: '#' + c2, fem }; });
  const CLUBS = [
    ...P('A', `Flamengo|FLA|80|c8102e|111111
Palmeiras|PAL|80|0b6b3a|ffffff
Cruzeiro|CRU|77|0a3d9c|ffffff
Fluminense|FLU|75|8a1538|0b6b45
Corinthians|COR|74|ffffff|111111
São Paulo|SAO|74|ffffff|d2122e
Atlético-MG|CAM|74|111111|ffffff
Bahia|BAH|75|0b5fb4|e2202c
Grêmio|GRE|73|1a8fd0|111111
Santos|SAN|72|ffffff|1b1b1b
Vasco|VAS|72|1a1a1a|ffffff
Bragantino|RBB|72|ffffff|d50032
Mirassol|MIR|72|f5d400|0b7a3b
Athletico-PR|CAP|72|c8102e|111111
Fortaleza|FOR|70|1447a8|d8182c
Vitória|VIT|69|d2122e|111111
Coritiba|CFC|69|ffffff|00643c
Juventude|JUV|67|0b7a45|ffffff
Novorizontino|NOV|67|f7d117|111111
Vila Nova|VIL|66|d5121e|ffffff`),
    ...P('B', `Botafogo|BOT|66|111111|ffffff
Internacional|INT|66|d5121e|ffffff
*Chapecoense|CHA|62|0b8a43|ffffff
Remo|REM|61|0b2a5b|ffffff
Cuiabá|CUI|62|0b7a3b|f5d400
Ceará|CEA|64|1a1a1a|ffffff
Criciúma|CRI|63|f7c600|111111
Atlético-GO|ACG|63|c8102e|111111
CRB|CRB|60|d5121e|ffffff
Goiás|GOI|63|006b3f|ffffff
Sport|SPT|64|c8102e|111111
Operário-PR|OPE|59|1a1a1a|ffffff
São Bernardo|SBE|58|f7d117|111111
Botafogo-SP|BSP|57|d5121e|ffffff
Athletic|ATH|57|ffffff|111111
Náutico|NAU|59|d5121e|ffffff
Maringá|MAR|55|1a1a1a|d5121e
Santa Cruz|STA|56|d5121e|111111
*Ferroviária|AFE|55|7a1230|ffffff
*Inter de Limeira|INL|54|1a1a1a|ffffff`),
    ...P('ENG', `Arsenal|ARS|89|e20613|ffffff
Manchester City|MCI|88|7ab8e6|ffffff
Liverpool|LIV|87|c8102e|ffffff
Chelsea|CHE|85|1246a8|ffffff
Manchester United|MUN|84|d5121e|111111
Aston Villa|AVL|84|7a1a45|9cc4ea
Newcastle|NEW|83|1a1a1a|ffffff
Tottenham|TOT|82|ffffff|14204a
Brighton|BHA|81|0a57b8|ffffff
Bournemouth|BOU|80|d5121e|111111
Crystal Palace|CRY|80|1b458f|c4122e
Nottingham Forest|NFO|80|dd0000|ffffff
Everton|EVE|79|0a3fa0|ffffff
Brentford|BRE|79|e30613|ffffff
Fulham|FUL|79|ffffff|111111
Sunderland|SUN|78|e2202c|ffffff
Leeds United|LEE|77|ffffff|1d428a
Coventry|COV|75|62b5e5|ffffff
Ipswich|IPS|75|1a4fb0|ffffff
Hull City|HUL|74|f5a12d|111111`),
    ...P('ESP', `Barcelona|BAR|90|a50044|0a4a94
Real Madrid|RMA|90|ffffff|b8963e
Atlético de Madrid|ATM|85|cb3524|ffffff
Villarreal|VIL|82|f7e01c|0a4a94
Athletic Bilbao|ATB|82|ee2523|ffffff
Betis|BET|81|0b8a4a|ffffff
*Real Sociedad|RSO|80|0a5cb0|ffffff
Celta|CEL|79|8ac3ee|ffffff
Sevilla|SEV|78|ffffff|d5121e
Valencia|VAL|78|ffffff|111111
Osasuna|OSA|77|c8102e|14204a
Espanyol|ESP|77|0a7bc4|ffffff
Rayo Vallecano|RAY|77|ffffff|e2202c
Getafe|GET|77|0a4fa3|ffffff
Alavés|ALA|75|0a4fb0|ffffff
Elche|ELC|75|ffffff|0b8a43
Levante|LEV|74|14408a|b4122e
Deportivo La Coruña|DEP|74|0a5cc0|ffffff
Racing Santander|RAC|74|ffffff|0b7a43
Málaga|MLG|73|5aa9dd|ffffff`),
    ...P('ITA', `*Inter de Milão|INT|88|0a3fa0|111111
Napoli|NAP|86|129fdc|ffffff
Milan|MIL|85|c8102e|111111
*Juventus|JUV|84|ffffff|111111
*Roma|ROM|84|8e1f2f|f0bc42
Como|COM|82|0a4a94|ffffff
*Atalanta|ATA|82|1b5fa8|111111
*Lazio|LAZ|80|87d8f7|ffffff
Bologna|BOL|80|a21c26|1a2f48
*Fiorentina|FIO|79|5b2a86|ffffff
Torino|TOR|76|8a1e03|ffffff
*Udinese|UDI|76|ffffff|111111
Genoa|GEN|75|a6192e|14204a
Sassuolo|SAS|75|00a651|111111
Parma|PAR|75|ffffff|1b3f8b
Cagliari|CAG|75|a6192e|14204a
Lecce|LEC|74|f7d117|c8102e
Monza|MON|73|d5121e|ffffff
Venezia|VEN|73|111111|0b7a4a
Frosinone|FRO|72|f7d117|0a4a94`),
    ...P('GER', `Bayern de Munique|BAY|90|dc052d|ffffff
Borussia Dortmund|BVB|85|fde100|111111
Bayer Leverkusen|B04|84|e32219|111111
RB Leipzig|RBL|83|ffffff|dd0741
Stuttgart|STU|82|ffffff|e32219
Eintracht Frankfurt|SGE|80|1a1a1a|e1000f
Hoffenheim|TSG|79|1961b5|ffffff
Freiburg|SCF|79|d5121e|111111
Borussia M'gladbach|BMG|77|ffffff|111111
Mainz|M05|77|c3141e|ffffff
Werder Bremen|SVW|76|1d9053|ffffff
Hamburgo|HSV|76|ffffff|0a3f86
Augsburg|FCA|76|ffffff|ba3733
Colônia|KOE|76|ed1c24|ffffff
Union Berlin|FCU|76|e2202c|ffffff
Schalke 04|S04|75|0a4aa3|ffffff
Paderborn|SCP|73|0a5ca8|111111
Elversberg|ELV|72|1a1a1a|ffffff`),
    ...P('FRA', `Paris Saint-Germain|PSG|90|12316b|da291c
Olympique de Marselha|OM|82|ffffff|2faee0
Monaco|ASM|81|e2202c|ffffff
Lens|RCL|81|e2202c|fdd000
Lille|LIL|80|d5121e|14204a
Lyon|OL|80|ffffff|12316b
Strasbourg|RCS|79|0a9adc|ffffff
Rennes|REN|78|d5121e|111111
Nice|NIC|76|c8102e|111111
Paris FC|PFC|75|14285a|ffffff
Toulouse|TFC|76|5a2d82|ffffff
Brest|SB|75|e2202c|ffffff
Lorient|FCL|74|f58113|111111
Auxerre|AJA|73|ffffff|0a4a94
Angers|SCO|73|1a1a1a|ffffff
Le Havre|HAC|73|79bde8|14285a
Troyes|EST|71|0a4fb0|ffffff
Le Mans|LEM|71|c8102e|f7d117`),
    ...P('SAU', `Al Hilal|HIL|79|0a4fc0|ffffff
Al Nassr|NAS|79|f7d117|0a3fa0
Al Ahli|AHL|78|0b7a43|ffffff
Al Ittihad|ITT|76|f7d117|111111
Al Qadsiah|QAD|76|d5121e|f7c600
Neom|NEO|73|1e5bd6|ffffff
Al Ettifaq|ETT|71|0b8a43|d5121e
Al Taawoun|TAA|71|f7c600|0a4a94
Al Shabab|SHA|70|ffffff|111111
Diriyah|DIR|69|4b2a7a|ffffff
Al Fateh|FAT|68|0a4a94|0b8a43
Al Khaleej|KHA|68|f7d117|0b7a43
Al Kholood|KHO|67|d5121e|ffffff
Al Fayha|FAY|67|f58113|0a4fa3
Al Riyadh|RIY|66|d5121e|111111
Al Hazem|HAZ|66|d5121e|0b7a43
Abha|ABH|66|0a5cc0|d5121e
Al Faisaly|FAI|66|8a1538|ffffff`),
    // adversários de copas internacionais
    ...P('SUL', `Barcelona de Guayaquil|BSC|69|f7d117|111111
Alianza Lima|ALI|67|14285a|ffffff
Sporting Cristal|CRI|66|7ac5ee|ffffff
América de Cali|AME|68|d5121e|ffffff
Junior|JUN|69|d5121e|ffffff
Peñarol|PEN|72|f7c600|111111
Nacional|NAC|71|ffffff|0a3f86
Colo-Colo|COL|69|ffffff|111111
Universidad de Chile|UCH|70|0a3fa0|d5121e
*LDU|LDU|71|ffffff|14204a
Independiente del Valle|IDV|70|1a1a1a|e6007e
Atlético Nacional|ANA|70|0b8a43|ffffff
Olimpia|OLI|68|ffffff|111111
Cerro Porteño|CCP|69|1f3f9c|d5121e
Universitario|UNI|67|f3ead0|a6192e
Bolívar|BOL|66|7ab8e6|ffffff`),
    ...P('EUR', `PSV|PSV|81|e2202c|ffffff
Ajax|AJA|78|ffffff|d2122e
Feyenoord|FEY|79|d5121e|111111
Club Brugge|BRU|78|0a5cb0|111111
Galatasaray|GAL|81|a6192e|fdb912
Fenerbahçe|FEN|80|14285a|f7d117
Celtic|CLT|76|0b8a43|ffffff
Olympiacos|OLY|77|d5121e|ffffff
Slavia Praga|SLA|76|d5121e|ffffff
Copenhague|FCK|76|ffffff|0a3fa0
Salzburg|RBS|76|ffffff|d5121e
Shakhtar|SHK|76|f58113|111111
*Union Saint-Gilloise|USG|77|f7d117|0a4a94`),
    ...P('POR', `Sporting|SCP|83|0b7a43|ffffff
Benfica|BEN|82|e2202c|ffffff
Porto|POR|82|0a4a94|ffffff
Braga|BRA|78|d5121e|ffffff
Vitória de Guimarães|VSC|74|ffffff|111111
Famalicão|FAM|72|ffffff|0a3fa0
Gil Vicente|GIL|71|d5121e|0a3fa0
Santa Clara|STC|70|d5121e|ffffff
Moreirense|MOR|70|0b7a43|ffffff
Estoril|ETP|70|f7d117|0a4a94
Rio Ave|RIO|70|0b7a43|ffffff
Marítimo|MRT|69|0b7a43|d5121e
Casa Pia|CPA|69|111111|ffffff
Arouca|ARO|69|f7d117|0a3fa0
Alverca|ALV|69|d5121e|0a3fa0
Nacional da Madeira|CDN|68|111111|ffffff
Estrela da Amadora|EAM|68|d5121e|0b7a43
Académico de Viseu|ACV|67|111111|ffffff`),
    ...P('ARG', `River Plate|RIV|77|ffffff|d5121e
Boca Juniors|BOC|76|0a3f86|f7c600
Racing Club|RAC|75|87c5ee|ffffff
Estudiantes|EDL|74|d5121e|ffffff
Rosario Central|ROS|74|f7c600|0a3f86
Vélez Sarsfield|VEL|73|ffffff|0a3fa0
Lanús|LAN|73|7a1530|ffffff
Independiente|CAI|72|d5121e|14204a
San Lorenzo|SLO|71|14285a|d5121e
Talleres|TAL|71|14204a|ffffff
Argentinos Juniors|ARJ|72|d5121e|ffffff
Huracán|HUR|70|ffffff|d5121e
Defensa y Justicia|DYJ|70|f7d117|0b7a43
Belgrano|BEL|70|6ac0ea|111111
Tigre|TIG|69|14408a|d5121e
Newell's Old Boys|NOB|68|d5121e|111111
Platense|PLA|69|ffffff|5a3420
Unión|UNI|68|d5121e|ffffff
Independiente Rivadavia|CIR|69|14285a|ffffff
Barracas Central|BAC|68|d5121e|ffffff
Gimnasia La Plata|GLP|67|ffffff|14285a
Instituto|INS|67|d5121e|ffffff
Banfield|BAN|67|0b7a43|ffffff
Atlético Tucumán|ATU|67|7ac5ee|ffffff
Central Córdoba|CCO|67|111111|ffffff
Deportivo Riestra|RIE|67|111111|ffffff
Sarmiento|SAR|65|0b7a43|ffffff
Aldosivi|ALD|65|0b7a43|f7d117
Gimnasia de Mendoza|GYM|64|ffffff|111111
Estudiantes de Río Cuarto|ERC|64|6ac0ea|ffffff`),
    ...P('ENG2', `West Ham|WHU|76|7a263a|6ac0ea
Wolverhampton|WOL|75|fdb913|111111
Burnley|BUR|75|6c1d45|99d6ea
Southampton|SOU|74|d71920|ffffff
Middlesbrough|MID|73|d5121e|ffffff
Birmingham City|BIR|72|1430a0|ffffff
Sheffield United|SHU|72|ee2737|111111
Wrexham|WRE|72|d5121e|ffffff
Norwich City|NOR|71|fff200|0b7a43
West Bromwich|WBA|71|14285a|ffffff
Bristol City|BRC|71|e2202c|ffffff
Millwall|MIL|71|14285a|ffffff
Stoke City|STK|70|e03a3e|ffffff
Swansea City|SWA|70|ffffff|111111
Watford|WAT|70|fbee23|ed2127
Derby County|DER|70|ffffff|111111
Queens Park Rangers|QPR|70|1d5ba4|ffffff
Preston|PNE|69|ffffff|14204a
Blackburn|BLB|69|0a4fa3|ffffff
Portsmouth|POM|69|1430a0|ffffff
Cardiff City|CDF|69|0a4fb0|ffffff
Charlton|CHA|68|d4021d|ffffff
Bolton|BWF|67|ffffff|14285a
Lincoln City|LIN|67|d5121e|ffffff`),
    ...P('ESP2', `Girona|GIR|75|d5121e|ffffff
Mallorca|MLL|75|e20613|111111
Oviedo|OVI|72|0a4fb0|ffffff
Las Palmas|LPA|71|f7e01c|0a4fb0
Almería|ALM|71|e2202c|ffffff
Valladolid|VLL|70|5a2d82|ffffff
Leganés|LEG|70|ffffff|0a4fb0
Granada|GRA|69|c8102e|ffffff
Sporting Gijón|SPG|69|d5121e|ffffff
Cádiz|CAD|69|f7e01c|0a4fb0
Eibar|EIB|69|14408a|a50044
Castellón|CAS|69|111111|ffffff
Burgos|BUR|68|ffffff|111111
Córdoba|COR|68|0b7a43|ffffff
Albacete|ALB|67|ffffff|a50044
Andorra|AND|67|1e3f9c|f7d117
Real Sociedad B|RSB|66|0a5cb0|ffffff
Tenerife|TEN|66|ffffff|0a4fb0
Ceuta|CEU|66|ffffff|111111
Celta Fortuna|CLF|65|8ac3ee|ffffff
Eldense|ELD|65|a50044|0a4fb0
Sabadell|SAB|65|ffffff|0a4fb0`),
    ...P('ITA2', `Hellas Verona|VER|73|14285a|f7d117
Cremonese|CRE|73|d5121e|8a8f96
Pisa|PIS|72|14285a|111111
Palermo|PAL|72|f4a6c0|111111
Sampdoria|SAM|70|1b5fa8|ffffff
Empoli|EMP|70|0a4fb0|ffffff
Cesena|CES|69|ffffff|111111
Modena|MOD|69|f7d117|0a3fa0
Catanzaro|CTZ|69|f7d117|d5121e
Avellino|AVE|67|0b7a43|ffffff
Padova|PAD|67|ffffff|d5121e
*Juve Stabia|JST|68|f7d117|0a3fa0
Südtirol|SUD|67|ffffff|d5121e
Carrarese|CRR|67|f7d117|0a4fb0
Mantova|MAN|66|ffffff|d5121e
Vicenza|VIC|66|ffffff|d5121e
Benevento|BNV|66|f7d117|d5121e
Virtus Entella|ENT|65|6ac0ea|ffffff
Ascoli|ASC|65|ffffff|111111
Arezzo|ARE|65|7a1530|ffffff`),
    ...P('GER2', `Wolfsburg|WOB|76|65b32e|ffffff
Hertha Berlin|BSC|72|0a4fa3|ffffff
St. Pauli|STP|74|5a3420|ffffff
Heidenheim|HDH|73|e2202c|14408a
Hannover 96|H96|72|111111|0b8a43
Darmstadt|D98|70|0a4fa3|ffffff
Kaiserslautern|FCK|70|d5121e|ffffff
Nuremberg|FCN|70|a6192e|ffffff
Karlsruher|KSC|69|0a4fa3|ffffff
Bochum|BOC|70|0a4fa3|ffffff
Holstein Kiel|KIE|69|0a4fa3|d5121e
Magdeburg|FCM|68|0a4fa3|ffffff
Arminia Bielefeld|DSC|68|0a4fa3|111111
Greuther Fürth|SGF|67|ffffff|0b8a43
Dynamo Dresden|SGD|68|f7d117|111111
Eintracht Braunschweig|EBS|67|f7d117|0a4fa3
Osnabrück|OSN|65|5a2d82|ffffff
Energie Cottbus|FCE|65|d5121e|ffffff`),
    ...P('FRA2', `Saint-Étienne|ASS|73|0b8a43|ffffff
Nantes|FCN|73|fcd405|0b7a43
Metz|FCM|72|7a1530|ffffff
Reims|SDR|71|d5121e|ffffff
Montpellier|MHC|70|14408a|f58113
Guingamp|EAG|67|d5121e|111111
Red Star|RSF|68|0b7a43|ffffff
Dunkerque|DUN|67|0a4fa3|ffffff
Annecy|ANN|66|d5121e|ffffff
Rodez|ROD|66|a50044|f7d117
Pau|PAU|66|f7d117|0a4fa3
Laval|LAV|65|f58113|111111
Grenoble|GF|65|0a4fa3|ffffff
Clermont|CF|66|a50044|0a4fa3
Nancy|NAN|66|ffffff|d5121e
Boulogne|BOU|64|d5121e|111111
Sochaux|SOC|65|fcd405|14285a
Dijon|DIJ|65|d5121e|ffffff`),
    /* só aparecem no estadual do seu estado */
    ...`RJ:Volta Redonda|VRE|57|f7d117|111111;Madureira|MAD|52|7a1f5c|f2c230;Nova Iguaçu|NIG|53|f07a1a|111111;Bangu|BAN|50|ffffff|d5121e
MG:América-MG|AMG|63|0b7a45|111111;Tombense|TOM|54|d5121e|ffffff;Uberlândia|UBE|51|0b7a45|ffffff;Pouso Alegre|PAL2|52|d5121e|111111
RS:Caxias|CAX|57|7a1230|1447a8;Ypiranga|YPI|57|f7d117|0b7a45;Brasil de Pelotas|BPE|53|d5121e|111111;São Luiz|SLU|52|d5121e|ffffff
PR:Londrina|LON|58|1e88d6|ffffff;Cianorte|CIA|52|1a3fa0|ffffff;Azuriz|AZU|51|14285a|2fb7c2
BA:Jacuipense|JAC|52|7a1230|f7d117;*Juazeirense|JUA|52|d5121e|f7d117;Jequié|JEQ|50|1447a8|f7d117;Atlético de Alagoinhas|ATA|51|d5121e|111111
CE:Ferroviário|FEC|54|d5121e|111111;Floresta|FLO|54|0b7a45|ffffff;Maracanã|MRC|51|1447a8|f7d117;Iguatu|IGU|49|1447a8|ffffff
GO:Anápolis|ANA|55|d5121e|1447a8;*Aparecidense|APA|54|1e6ec8|ffffff;Goiatuba|GOB|50|1447a8|f7d117
SC:Avaí|AVA|62|1e6ec8|ffffff;Figueirense|FIG|57|111111|ffffff;Brusque|BRU|57|f7d117|d5121e;Joinville|JEC|53|d5121e|111111
PA:Paysandu|PAY|61|5fb8ec|ffffff;*Tuna Luso|TUN|50|0b7a45|ffffff;Águia de Marabá|AGU|52|1e6ec8|d5121e;Cametá|CAM2|49|d5121e|111111;Castanhal|CAS|50|f7d117|d5121e
MT:Operário-MT|OVG|52|d5121e|0b7a45;Mixto|MIX|52|111111|ffffff;União Rondonópolis|URO|51|d5121e|ffffff;Luverdense|LUV|52|0b7a45|ffffff;Primavera-MT|PRI|51|d5121e|111111
AL:CSA|CSA|58|1447a8|ffffff;ASA|ASA|55|111111|ffffff;Murici|MUR|50|0b7a45|ffffff;Coruripe|CRP|49|0b7a45|f7d117;Penedense|PEN|49|d5121e|ffffff
PE:Retrô|RET|57|1e6ec8|f7d117;Central|CEN|52|111111|ffffff;Maguary|MAG|50|1447a8|d5121e`.split('\n').flatMap(l => P('EST', l.slice(3).replace(/;/g, '\n')).map(c => ({ ...c, sig: c.sig.slice(0, 3), uf: l.slice(0, 2) })))
  ];
  const LEAGUES = {
    A: { sub: 'B', n: 4, nome: 'Brasileirão Série A', art: 'do', copa: 'Copa do Brasil', tier: 2, sal: 45, base: 72, r: [65, 82], intl: ['Libertadores', 6, 'Copa Sul-Americana', 12] }, B: { nome: 'Brasileirão Série B', art: 'do', copa: 'Copa do Brasil', tier: 1, sal: 5, base: 59, r: [54, 66] },
    ENG: { cont: 'EU', sub: 'ENG2', n: 3, nome: 'Premier League', art: 'da', copa: 'Copa da Inglaterra', eu: 1, tier: 3, sal: 260, base: 81, r: [74, 91], intl: ['Champions League', 5, 'Liga Europa', 7] }, ESP: { cont: 'EU', sub: 'ESP2', n: 3, nome: 'La Liga', art: 'da', copa: 'Copa do Rei', eu: 1, tier: 3, sal: 190, base: 80, r: [72, 91], intl: ['Champions League', 4, 'Liga Europa', 6] },
    ITA: { cont: 'EU', sub: 'ITA2', n: 3, nome: 'Serie A Italiana', art: 'da', copa: 'Copa da Itália', eu: 1, tier: 3, sal: 170, base: 80, r: [71, 90], intl: ['Champions League', 4, 'Liga Europa', 6] }, GER: { cont: 'EU', sub: 'GER2', n: 3, nome: 'Bundesliga', art: 'da', copa: 'Copa da Alemanha', eu: 1, tier: 3, sal: 180, base: 80, r: [71, 91], intl: ['Champions League', 4, 'Liga Europa', 6] },
    FRA: { cont: 'EU', sub: 'FRA2', n: 2, nome: 'Ligue 1', art: 'da', copa: 'Copa da França', eu: 1, tier: 3, sal: 150, base: 79, r: [70, 91], intl: ['Champions League', 3, 'Liga Europa', 5] }, POR: { cont: 'EU', nome: 'Liga Portugal', copa: 'Taça de Portugal', tier: 2.5, sal: 70, base: 75, r: [65, 85], intl: ['Champions League', 2, 'Liga Europa', 5] },
    ARG: { nome: 'Campeonato Argentino', copa: 'Copa Argentina', tier: 2, sal: 32, base: 70, r: [62, 80], intl: ['Libertadores', 6, 'Copa Sul-Americana', 12] },
    ENG2: { cont: 'EU', nome: 'Championship', copa: 'Copa da Inglaterra', tier: 1.8, sal: 65, base: 71, r: [65, 77] }, ESP2: { cont: 'EU', nome: 'La Liga 2', copa: 'Copa do Rei', tier: 1.5, sal: 30, base: 69, r: [63, 76] },
    ITA2: { cont: 'EU', nome: 'Serie B Italiana', copa: 'Copa da Itália', tier: 1.5, sal: 28, base: 68, r: [63, 75] }, GER2: { cont: 'EU', nome: '2. Bundesliga', copa: 'Copa da Alemanha', tier: 1.5, sal: 34, base: 69, r: [63, 76] },
    FRA2: { cont: 'EU', nome: 'Ligue 2', copa: 'Copa da França', tier: 1.5, sal: 22, base: 67, r: [62, 75] },
    SAU: { nome: 'Liga Saudita', art: 'da', copa: 'Copa do Rei Saudita', tier: 2, sal: 560, base: 73, r: [64, 81], intl: ['Champions da Ásia', 0, '', 0] }
  };
  const N = t => t.trim().split('\n').map(l => { const [nome, sig, lvl, c1, c2, conf] = l.split('|'); return { nome, sig, lvl: +lvl, c1: '#' + c1, c2: '#' + c2, conf }; });
  const NAC = N(`Argentina|ARG|89|74acdf|ffffff|S
Uruguai|URU|82|6ab4e4|111111|S
Colômbia|COL|82|fcd116|14408a|S
Equador|EQU|80|ffdd00|14408a|S
Paraguai|PAR|77|d5121e|ffffff|S
Peru|PER|73|ffffff|d5121e|S
Chile|CHI|74|d5121e|14408a|S
Venezuela|VEN|74|7a1530|f7c600|S
Bolívia|BOL|70|0b7a3b|f7d117|S
Estados Unidos|EUA|78|ffffff|14204a|C
México|MEX|79|0b6b45|ffffff|C
Canadá|CAN|77|d5121e|ffffff|C
Costa Rica|CRC|71|d5121e|14408a|C
Panamá|PAN|72|d5121e|ffffff|C
Jamaica|JAM|70|f7c600|0b7a3b|C
França|FRA|90|21304f|ffffff|E
Espanha|ESP|90|c60b1e|ffc400|E
Inglaterra|ING|88|ffffff|1d2f5f|E
Portugal|POR|87|a4161a|0c6b36|E
Alemanha|ALE|86|ffffff|111111|E
Holanda|HOL|86|f36c21|ffffff|E
Itália|ITA|84|0a5cb0|ffffff|E
Bélgica|BEL|83|d5121e|111111|E
Croácia|CRO|82|ffffff|d5121e|E
Suíça|SUI|80|d5121e|ffffff|E
Dinamarca|DIN|80|c8102e|ffffff|E
Noruega|NOR|82|ba0c2f|14204a|E
Áustria|AUT|79|d5121e|ffffff|E
Turquia|TUR|80|d5121e|ffffff|E
Marrocos|MAR|84|c1272d|006233|F
Senegal|SEN|81|ffffff|0b7a3b|F
Costa do Marfim|CIV|78|f77f00|ffffff|F
Nigéria|NGA|78|0b8a43|ffffff|F
Egito|EGI|77|ce1126|111111|F
Gana|GAN|75|ffffff|111111|F
Argélia|ALG|77|ffffff|0b7a3b|F
Japão|JAP|81|1b2a80|ffffff|O
Coreia do Sul|COR|78|d5121e|111111|O
Austrália|AUS|76|f7c600|0b6b45|O
Irã|IRA|76|ffffff|d5121e|O
Arábia Saudita|KSA|73|0b7a43|ffffff|O`);
  /* Formação de cada time. Com escalação de 2026 conferida: Série A do Brasil, Itália, Inglaterra, Espanha e a maioria das seleções. O resto é estimativa pelo costume do time ou da liga. */
  const FM = {
    '4-3-3': 'Argentina|Colômbia|México|Holanda|Itália|Noruega|Senegal|Brasil|Bahia|Coritiba|Santa Cruz|Barcelona|Elche|Levante|Lazio|Fiorentina|Sassuolo|Lecce|RB Leipzig|Paris Saint-Germain|Lille|Lyon|Rennes|Al Hilal|Al Ahli|Nacional|PSV|Ajax|Feyenoord|Porto|Gil Vicente|Boca Juniors|Racing Club|Argentinos Juniors|Banfield|Burnley|Swansea City|Granada|Córdoba|Cesena|Magdeburg',
    '4-4-2': 'Uruguai|Equador|Paraguai|Canadá|Panamá|Nigéria|Egito|Coreia do Sul|Arábia Saudita|Ferroviária|Atlético de Madrid|Villarreal|Valencia|Getafe|Deportivo La Coruña|Málaga|Eintracht Frankfurt|Colônia|Monaco|Toulouse|Neom|Al Taawoun|Al Shabab|Al Fayha|Abha|Al Faisaly|Atlético Nacional|Bolívar|Tigre|Unión|Aldosivi|Gimnasia de Mendoza|West Bromwich|Bristol City|Queens Park Rangers|Girona|Mallorca|Las Palmas|Leganés|Sporting Gijón|Cádiz|Burgos|Real Sociedad B|Tenerife|Eldense|Cremonese|Heidenheim|Bochum|Guingamp|Grenoble',
    '4-2-3-1': 'Peru|Chile|Venezuela|França|Espanha|Inglaterra|Portugal|Alemanha|Bélgica|Croácia|Suíça|Dinamarca|Áustria|Turquia|Marrocos|Costa do Marfim|Gana|Argélia|Flamengo|Cruzeiro|Fluminense|Corinthians|Atlético-MG|Santos|Bragantino|Mirassol|Fortaleza|Vitória|Novorizontino|Vila Nova|Botafogo|Remo|Ceará|Criciúma|Atlético-GO|Goiás|Sport|Operário-PR|Náutico|Arsenal|Manchester City|Liverpool|Chelsea|Manchester United|Aston Villa|Newcastle|Tottenham|Brighton|Bournemouth|Everton|Brentford|Fulham|Sunderland|Real Madrid|Athletic Bilbao|Betis|Real Sociedad|Sevilla|Osasuna|Rayo Vallecano|Racing Santander|Como|Atalanta|Frosinone|Bayern de Munique|Bayer Leverkusen|Stuttgart|Freiburg|Werder Bremen|Elversberg|Olympique de Marselha|Strasbourg|Paris FC|Brest|Le Havre|Al Nassr|Al Ittihad|Al Ettifaq|Al Khaleej|Al Kholood|Al Riyadh|Barcelona de Guayaquil|Sporting Cristal|América de Cali|Junior|Colo-Colo|Club Brugge|Galatasaray|Fenerbahçe|Celtic|Olympiacos|Salzburg|Sporting|Benfica|Braga|Vitória de Guimarães|Famalicão|Santa Clara|Moreirense|Marítimo|Casa Pia|Arouca|Nacional da Madeira|Estrela da Amadora|Académico de Viseu|River Plate|Estudiantes|Rosario Central|Vélez Sarsfield|Lanús|Independiente|Talleres|Huracán|Defensa y Justicia|Belgrano|Newell\'s Old Boys|Platense|Independiente Rivadavia|Barracas Central|Central Córdoba|Sarmiento|Wolverhampton|Southampton|Middlesbrough|Birmingham City|Norwich City|Millwall|Stoke City|Watford|Portsmouth|Charlton|Bolton|Oviedo|Almería|Eibar|Andorra|Ceuta|Hellas Verona|Palermo|Empoli|Modena|Benevento|Ascoli|Wolfsburg|Hertha Berlin|Nuremberg|Dynamo Dresden|Eintracht Braunschweig|Saint-Étienne|Reims|Montpellier|Red Star|Dunkerque|Annecy|Nancy|Sochaux',
    '3-5-2': 'Bolívia|Maringá|Alavés|Inter de Milão|Torino|Udinese|Parma|Cagliari|Venezia|Borussia Dortmund|Mainz|Hamburgo|Union Berlin|Le Mans|Al Qadsiah|Universidad de Chile|LDU|Universitario|San Lorenzo|Blackburn|Albacete|Sabadell|Catanzaro|Avellino|Padova|Juve Stabia|Carrarese|Arezzo|St. Pauli|Nantes',
    '3-4-2-1': 'Estados Unidos|Japão|Palmeiras|São Paulo|Athletico-PR|Internacional|Cuiabá|Crystal Palace|Nottingham Forest|Leeds United|Coventry|Ipswich|Espanyol|Napoli|Milan|Juventus|Roma|Genoa|Monza|Hoffenheim|Borussia M\'gladbach|Augsburg|Schalke 04|Paderborn|Lens|Nice|Lorient|Auxerre|Slavia Praga|Copenhague|Union Saint-Gilloise|Estoril|Instituto|Wrexham|Preston|Lincoln City|Castellón|Sampdoria|Südtirol|Mantova|Vicenza|Darmstadt|Kaiserslautern|Karlsruher|Osnabrück|Energie Cottbus',
    '5-4-1': 'Costa Rica|Austrália|Irã|Chapecoense|Botafogo-SP|Al Hazem|Metz',
    '4-1-4-1': 'Jamaica|Grêmio|Vasco|CRB|Athletic|Inter de Limeira|Troyes|Diriyah|Peñarol|Independiente del Valle|Olimpia|Cerro Porteño|Shakhtar|Rio Ave|Atlético Tucumán|West Ham|Cardiff City|Holstein Kiel|Clermont',
    '3-4-3': 'Juventude|São Bernardo|Celta|Bologna|Alianza Lima|Alverca|Celta Fortuna|Hannover 96|Arminia Bielefeld',
    '5-3-2': 'Hull City|Angers|Al Fateh|Deportivo Riestra|Estudiantes de Río Cuarto|Sheffield United|Derby County|Virtus Entella|Rodez|Pau|Boulogne',
    '4-3-1-2': 'Gimnasia La Plata|Valladolid|Pisa|Greuther Fürth|Laval|Dijon'
  }, FN = new Map(); for (const k in FM) FM[k].split('|').forEach(n => FN.set(n, k));
  const PAD = { A: '4-2-3-1', B: '4-3-3', ENG2: '4-2-3-1', ESP2: '4-2-3-1', ITA2: '3-5-2', GER2: '4-2-3-1', FRA2: '4-2-3-1', POR: '4-3-3', ARG: '4-4-2', SAU: '4-2-3-1', SUL: '4-2-3-1', EUR: '4-3-3' }, forma = c => c ? FN.get(c.nome) || PAD[c.lg] || '4-3-3' : '4-3-3';
  /* times e países que pedem "a": da Chapecoense, a Roma, na Argentina */
  const FEM = 'Aparecidense|Juazeirense|Tuna Luso|Chapecoense|Ferroviária|Inter de Limeira|Juventus|Roma|Inter de Milão|Atalanta|Lazio|Fiorentina|Udinese|Real Sociedad B|Real Sociedad|LDU|Universidad de Chile|Sampdoria|Cremonese|Carrarese|Juve Stabia|Virtus Entella|Unión|Argentina|Colômbia|Venezuela|Bolívia|Costa Rica|Jamaica|França|Espanha|Inglaterra|Alemanha|Holanda|Itália|Bélgica|Croácia|Suíça|Dinamarca|Noruega|Áustria|Turquia|Costa do Marfim|Nigéria|Argélia|Coreia do Sul|Austrália|Arábia Saudita', RF = new RegExp('(^|[^\\p{L}])(d|n|pel|a)?([oO]) (?=(' + FEM + ')(?!\\p{L}))', 'gu');
  const concorda = t => String(t).replace(RF, (_, a, p, o) => a + (p === 'a' ? 'à' : (p || '') + (o === 'O' ? 'A' : 'a')) + ' ');
  return { CLUBS, LEAGUES, NAC, forma, concorda };
})();
if (typeof module !== 'undefined') module.exports = DATA;
