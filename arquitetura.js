/* Arquitetura dos estádios: uma ficha por estádio (formato, arquibancadas, cobertura, fachada) e o gerador que monta a forma.
   A mesma forma serve à abertura, às cenas e às câmeras da partida. Desenho próprio, feito olhando fotos dos estádios reais.
   fN.N formato (2 oval, 4 cantos redondos, 9 retangular) | hF,P,D,E altura do fundo, da frente, da direita e da esquerda (0 = lado aberto)
   nN anéis | ca cantos abertos | cNN[FPDE] quanto a cobertura avança, e em que lados | iN quanto ela sobe para dentro
   r:tipo:cor cobertura | w:tipo:cor:cor2 fachada | b:perfil da parede | x:enfeite:valores */
const Arq = (() => {
  const D = {
    /* Brasil */
    'Maracanã': 'f2.3 h29 n2 c84 i1 r:lona:f1f3f4 w:aneis:d8d3c8 x:costelas:60:d8d3c8:1.5',
    'Nubank Parque': 'f5.5 h29 n3 c70 i0 r:lisa:f3f4f5 w:malha:b9c0c6:0a6b3c x:cantos:aeb6bd:9:6',
    'Mineirão': 'f2.3 h25 n2 c72 i1 r:lona:eceef0 w:aberta:9a9a96:3a4048 x:costelas:80:a9a8a3:8',
    'Neo Química Arena': 'f9 h24,29,14,14 n2 c96FP i-1 ca r:lisa:f6f7f8 w:placas:f4f5f6:2b333c x:predio:P:30:8:f4f5f6',
    'MorumBIS': 'f2.4 h27 n3 c0 w:aneis:cfc9bf:8c1c24 x:costelas:64:c9c3b8:3 x:refl:6',
    'Arena MRV': 'f5 h28 n3 c88 i0 r:lisa:2b2f36 w:placas:1c1f25:c9ced4 x:led:ffffff',
    'Arena Fonte Nova': 'f2.8 h27,27,27,9 n3 c74FPD i1 r:lona:f4f5f6 w:aberta:dfe3e6:5c7c98 x:anelx:e9edf0',
    'Arena do Grêmio': 'f3.6 h29 n3 c78 i1 r:lona:e8ebee w:vidro:1b5fae:0f3f86 b:abre x:folhas:e9eef2:56',
    'Vila Belmiro': 'f9 h12,14,8,8 n2 c55FP ca r:chapa:e9ecee w:liso:f2f2f2:17191d x:refl:4',
    'São Januário': 'f2.6 h13,15,10,0 n1 c55P r:chapa:d9d4c6 w:arcos:e6dcc4:8d2630 x:refl:4',
    'Arena da Baixada': 'f8 h23 n2 c120 i0 r:vidro:aeb8c0 w:liso:3a3f47:c8102e x:trel:7d8792',
    'Castelão': 'f2.6 h27 n2 c70 i-1 r:chapa:cfd4d9 w:laminas:aab1b8:7b848d b:bojo x:costelas:60:dfe3e7:4',
    'Barradão': 'f3 h13,14,13,8 n1 c0 w:liso:c9c2b6 x:refl:4',
    'Couto Pereira': 'f2.8 h19,24,15,19 n2 c70P r:chapa:eef0f1 w:listras:f2f4f3:0f7a45 x:refl:4',
    'Alfredo Jaconi': 'f8 h11,12,7,7 n1 c60FP ca r:chapa:dfe4e2 w:liso:e9ece9:0f7a45 x:refl:4',
    'Estádio Olímpico Nilton Santos': 'f2.4 h22,22,17,17 n2 c80FP i2 r:lisa:eef1f4 w:aberta:d5d8da:7e8993 x:arcos:FP:f1f4f6 x:arcos:DE:f1f4f6',
    'Beira-Rio': 'f2.3 h25 n2 c86 i0 r:lona:f7f8f8 w:folha:f4f6f6:d8dde1 b:bojo x:folhas:ffffff:65',
    'Arena Pantanal': 'f9 h24,24,18,18 n2 c86 ca i0 r:lisa:eceff0 w:laminas:8d7f6c:6e6253 x:portico:c9cfd2',
    'Ilha do Retiro': 'f3 h15,16,13,13 n1 c55P r:chapa:d6d9dc w:liso:c8102e:17191d x:refl:4',
    'Aflitos': 'f8 h9,12,9,9 n1 c55P ca r:chapa:e3e5e6 w:liso:e9e9e9:c8102e x:refl:4',
    'Estádio do Arruda': 'f2.3 h22,24,20,20 n2 c0 w:aneis:cbc6bb x:refl:4 x:costelas:52:c2bdb1:2',
    'Arena Condá': 'f9 h9,12,9,9 n1 c80P ca r:chapa:0f7a45 w:liso:e9ece9:0f7a45 x:refl:4',
    'Heriberto Hülse': 'f9 h9,12,9,8 n1 c70P ca r:chapa:f2c531 w:listras:f2c531:17191d x:refl:4',
    'Serra Dourada': 'f2.3 h20 n1 c40P w:aneis:cfcac0 x:refl:4',
    /* Espanha */
    'Camp Nou': 'f2.6 h38 n3 c78 i0 r:lona:e4e7ea w:aneis:e2ded6:8a1f3c x:anelx:d6dade',
    'Santiago Bernabéu': 'f5 h40 n4 c92 i0 r:lisa:c9cfd6 w:laminas:c4cbd3:8a95a2 b:bojo x:led:dfe8ff',
    'Estadio Riyadh Air Metropolitano': 'f2.7 h34 n3 c88 i-3 r:lona:fbfbfb w:liso:b9b4ab:8f8a80 x:anelx:f0f2f4 b:abre',
    'Estadio de la Cerámica': 'f9 h20 n2 c60 r:chapa:f5d210 w:placas:f5d210:e0bd08 x:refl:4',
    'Estadio San Mamés': 'f4.5 h30 n2 c86 i0 r:lona:f0f2f4 w:folha:f2f4f5:c9ced3 x:trel:ee2523 b:abre',
    'Estadio La Cartuja': 'f2.2 h27 n2 c62 i0 r:lisa:dfe3e6 w:liso:e6e4de:7c96a8',
    'Reale Arena': 'f4.5 h24 n2 c84 i1 r:lona:dfe8f2 w:folha:e6edf4:1f5fc4 b:bojo',
    'Balaídos': 'f8 h19,21,15,15 n2 c86FP ca r:lisa:c3cbd2 w:laminas:b4bfc9:8fa0ad b:bojo',
    'Ramón Sánchez-Pizjuán': 'f3.6 h25,28,24,24 n2 c55P r:chapa:eef0f1 w:placas:d2121d:f2f2f2',
    'Mestalla': 'f6 h32,30,30,30 n3 c50P r:chapa:e3e5e7 w:listras:ee7a1e:17191d x:refl:4',
    'RCDE Stadium': 'f7 h25 n2 c84 i0 r:lisa:e6e9ec w:placas:1277bd:dfe6ec x:trel:f0f3f5',
    'Riazor': 'f4.5 h23,23,18,20 n2 c74 r:chapa:e9ecef w:liso:e4e8ea:1f5fc4 x:torre:e4dfd2:34',
    'La Rosaleda': 'f7 h22,24,22,22 n2 c60FP r:chapa:e8ebee w:placas:e9edf0:5aa8dc x:refl:4',
    'Estadio El Sadar': 'f8 h24 n2 c78 i0 r:lona:f0f1f2 w:laminas:a3161f:7d0f17 b:abre',
    'Vallecas Stadium': 'f9 h12,14,0,11 n1 c60FP ca r:chapa:dfe3e6 w:liso:e8e8e4:d2121d x:refl:4',
    'Estadio Coliseum': 'f7 h16,18,14,14 n1 c55P r:chapa:dfe3e8 w:liso:e8ebef:1f4fa8 x:refl:4',
    'El Molinón': 'f7 h20 n2 c78 r:chapa:dfe3e6 w:placas:d2121d:f2f2f2 x:refl:4',
    /* Inglaterra */
    'Emirates Stadium': 'f2.5 h31 n3 c82 i-2 r:chapa:c9ced3 w:vidro:8fa3b2:d8101f b:abre x:tri:eef1f3 x:anelx:e6eaee',
    'Etihad Stadium': 'f2.6 h30,30,30,24 n3 c82 i1 r:lisa:dfe4e8 w:liso:d5dbe0:6cabdd x:mastros:12:eef2f5 x:espirais:8:c9d0d6',
    'Anfield': 'f9 h23,33,28,20 n2 c90 ca i-2 r:chapa:c9ced3 w:tijolo:8d3b2e:3a3f46 x:trel:e4e8eb',
    'Stamford Bridge': 'f9 h24,30,22,22 n2 c86 i-1 r:chapa:dbe1e7 w:tijolo:b98a63:0a4595 x:trel:dfe5ea x:predio:D:24:12:c79f74',
    'Old Trafford': 'f7 h38,27,28,28 n3 c88 i-2 r:chapa:e6e9ec w:tijolo:9c3a30:d2121d x:trel:f3f5f6 x:cantos:eef1f3:7:4',
    'Villa Park': 'f9 h26,22,24,23 n2 c84 ca i-1 r:chapa:d9dde1 w:tijolo:9a4b3a:7a0a33 x:trel:dfe4e8',
    "St James' Park": 'f8 h40,21,40,21 n3 c88 i-2 r:vidro:e6eaee w:placas:d6dade:8b949c x:trel:f4f6f8',
    'Tottenham Hotspur Stadium': 'f2.9 h34 n3 c90 i-1 r:lisa:b9c1c9 w:laminas:cdd5db:3f5568 b:bojo x:led:dfe8ff',
    'American Express Stadium': 'f4.2 h23,27,16,16 n2 c84 i0 r:lisa:a9cbe6 w:liso:eef1f2:0057b8 x:arcos:FP:f4f7f9 b:bojo',
    'Dean Court': 'f9 h10 n1 c80 ca r:chapa:3a3f46 w:liso:d2121d:17191d x:refl:4',
    'Selhurst Park': 'f9 h15,18,22,13 n2 c84 ca r:chapa:e6eaee w:tijolo:a5583f:1b458f x:refl:4',
    'City Ground': 'f9 h20,16,24,20 n2 c84 ca r:chapa:e1e5e8 w:tijolo:a23a2e:d2121d x:refl:4',
    'Hill Dickinson Stadium': 'f8 h30,30,32,28 n2 c84 i-2 r:lisa:aab4bd w:tijolo:7d4636:9aa6b0 b:barril',
    'Brentford Community Stadium': 'f8 h16,20,14,16 n1 c86 i1 r:chapa:cfd5da w:placas:8e979f:e30613',
    'Craven Cottage': 'f9 h24,13,14,14 n2 c80 ca r:chapa:d9dee2 w:tijolo:a5503b:e6dcc8 x:predio:E:9:8:a5503b',
    'Stadium of Light': 'f6 h22,27,27,22 n2 c84 i1 r:chapa:e9ecee w:tijolo:a3573f:e21a23 x:tri:f6f8f9',
    'Elland Road': 'f9 h29,17,18,18 n2 c84 ca i-1 r:chapa:c7ccd1 w:tijolo:c0a57b:1d5fa8 x:trel:e9edf0',
    'London Stadium': 'f2.2 h27 n2 c74 i0 r:lona:dfe3e6 w:aberta:e9ecee:59636e x:anelx:ffffff x:tri:f2f5f7',
    'Molineux Stadium': 'f9 h18,20,27,18 n2 c84 ca r:chapa:d9dde1 w:tijolo:b7814f:fdb913 x:trel:eef0f2',
    'Coventry Building Society Arena': 'f8 h17,22,17,17 n1 c84 r:chapa:cfd6dc w:placas:9fb0bd:5aa8dc',
    'Portman Road': 'f9 h17,17,22,20 n2 c80 ca r:chapa:dfe3e8 w:tijolo:a5553f:1f4fa8 x:refl:4',
    'MKM Stadium': 'f3.4 h17,24,17,17 n1 c84 i1 r:chapa:eef1f3 w:liso:e8ebed:f5971d',
    'Celtic Park': 'f6 h32,20,32,32 n2 c86 i-1 r:chapa:dfe4e2 w:tijolo:8d4b38:0b8a43 x:trel:eef2f0',
    'Wembley': 'f2.7 h36 n3 c80 i0 r:lisa:d9dfe5 w:vidro:a9bccb:dfe6eb x:arco:ffffff b:abre',
    /* Itália */
    'San Siro': 'f7 h36 n3 c92 i0 r:vidro:c3c8cc w:faixas:d3cdc1:8f897d x:espirais:11:cfc9bd x:vigas:c22f2a',
    'Stadio Diego Armando Maradona': 'f2.2 h21 n2 c60 i1 r:vidro:c9cfd4 w:aneis:d2cec4 x:tri:9aa5ae',
    'Juventus Stadium': 'f4.6 h24 n2 c84 i-1 r:lisa:eef0f2 w:placas:e4e6e8:9aa1a8 x:mastros:4:f4f6f7',
    'Stadio Olimpico': 'f2.2 h22 n1 c72 i0 r:lona:eef1f3 w:aneis:d9d5cb x:anelx:ffffff x:tri:f4f6f8',
    'Stadio Giuseppe Sinigaglia': 'f2.8 h9,12,9,9 n1 c50P r:chapa:dfe4e8 w:arcos:e6e0d0:1f4fa8 x:refl:4',
    'New Balance Arena': 'f9 h15 n1 c84 r:lisa:9aa2aa w:canelada:8d959d:1f4fa8 b:abre',
    "Stadio Renato Dall'Ara": 'f2.3 h15,17,15,15 n1 c55P r:chapa:d9dde0 w:arcos:b5563c:e2c9a6 x:torre:b5563c:44 x:refl:4',
    'Stadio Artemio Franchi': 'f2.4 h16,17,16,16 n1 c50P r:lisa:e6e6e2 w:aberta:dcd9d1:8f8c86 x:torre:f1f0ea:58 x:refl:4',
    'Stadio Olimpico Grande Torino': 'f2.4 h18 n2 c74 r:lisa:e6e8ea w:arcos:e4dccb:7a1a2a',
    'Stadio Luigi Ferraris': 'f9 h22 n2 c84 r:lisa:e9ecee w:tijolinho:b0523c:c98a6a x:cantos:b0523c:8:8 x:trel:f4f6f7',
    'Stadio Friuli': 'f4.2 h17,20,17,17 n1 c84 i0 r:lisa:e6e9ec w:losango:c9ced3:9aa1a8 x:arcos:P:f4f6f8',
    'Unipol Domus': 'f9 h11 n1 c55FP ca r:chapa:dfe3e6 w:liso:1a2f5a:a21c26 x:refl:4',
    'Stadio Pier Luigi Penzo': 'f9 h7,9,7,7 n1 c50P ca r:chapa:d9dde0 w:tijolinho:b5654a:e6dcc8 x:refl:4',
    'Stadio Marcantonio Bentegodi': 'f2.2 h25 n3 c70 i0 r:chapa:d6dadd w:aneis:cbc7bd x:costelas:56:d0ccc2:3',
    'Stadio Renzo Barbera': 'f3 h18,20,18,18 n2 c55P r:chapa:dfe3e6 w:aneis:dcd3c4 x:refl:4',
    /* Alemanha */
    'Allianz Arena': 'f2.9 h34 n3 c88 i-2 r:almofada:f3f1ee w:almofada:f3f1ee:c8102e b:bojo',
    'Signal Iduna Park': 'f8 h33,33,35,33 n2 c86 i0 r:chapa:dcdfe2 w:aberta:b7bcc1:3a3f46 x:mastros:8:fde100',
    'BayArena': 'f2.6 h20 n2 c96 i2 r:lisa:f4f6f7 w:aberta:e6e9ec:e2001a x:anelx:ffffff',
    'Red Bull Arena|47800': 'f2.7 h26,28,24,24 n2 c80 i1 r:lisa:dfe3e6 w:vidro:9fb0bd:dd0741 x:arcos:FP:eef1f3 b:bojo',
    'Red Bull Arena|30188': 'f8 h20 n2 c84 r:lisa:dfe3e6 w:vidro:a9b8c3:dd0741',
    'MHPArena': 'f2.4 h27 n2 c84 i-1 r:lona:f6f7f8 w:aberta:d9dde0:7d8790 x:anelx:f0f3f5 x:mastros:24:f0f3f5',
    'Deutsche Bank Park': 'f3.4 h26 n2 c82 i0 r:lona:e9ebee w:vidro:8fa5b5:17191d x:anelx:dfe4e8',
    'Borussia-Park': 'f6 h28 n2 c84 i0 r:lona:eceef0 w:aberta:9aa2a9:4a5259 x:escoras:c3cad0:40',
    'Weserstadion': 'f3.2 h24 n2 c84 i0 r:solar:3c5a8a w:solar:35507c:dfe6ec x:refl:4 x:espirais:4:cfd5da',
    'Volksparkstadion': 'f4 h27 n2 c88 i-3 r:lona:e9ecee w:aberta:9aa2aa:4d565f x:mastros:32:dfe4e8',
    'RheinEnergieStadion': 'f9 h26 n2 c84 i-1 r:chapa:cfd5da w:vidro:9fb0bc:4d565f x:colunas:e6f2ff:46',
    'Stadion An der Alten Försterei': 'f9 h11,17,11,11 n1 c80 r:chapa:dcdfe1 w:tijolinho:a5563f:d2121d x:refl:4',
    'Veltins-Arena': 'f3.4 h29 n2 c125 i4 r:lona:f1f4f6 w:vidro:5f8fc0:0a4ea2',
    'Olympiastadion': 'f2.2 h21,21,21,0 n2 c78 i0 r:lona:eef0f0 w:pilares:cbbf9f:a89c7e',
    'Europa-Park Stadion': 'f8 h20,24,20,20 n1 c84 r:chapa:cfd4d8 w:aberta:8d969d:3f474e x:escoras:3a4148:44',
    'Fritz-Walter-Stadion': 'f8 h28,28,30,28 n2 c88 i0 r:chapa:c3c8cc w:aberta:a9aeb2:c8102e x:escoras:c8102e:40',
    'Max-Morlock-Stadion': 'f2.6 h20 n2 c76 i1 r:chapa:d6dadd w:aneis:c6c2b8 x:refl:4',
    'Millerntor-Stadion': 'f9 h17,20,17,17 n1 c84 ca r:chapa:c9ced2 w:tijolinho:7d3b2c:5b3a26 x:refl:4',
    /* França */
    'Parc des Princes': 'f2.9 h27 n2 c84 i0 r:lisa:e3e0d8 w:pilares:cfcac0:7c7a75 x:laminas3:d9d4c9:50',
    'Stade Vélodrome': 'f3 h34,38,22,22 n2 c86 i2 r:onda:f6f8f9 w:folha:f0f3f5:cfd7dd x:anelx:f6f8f9',
    'Parc Olympique Lyonnais': 'f3.4 h30 n3 c94 i1 r:lona:eef0f1 w:aberta:e6e9eb:8f989f x:escoras:f0f2f3:52',
    'Stade Pierre-Mauroy': 'f5 h31 n3 c96 i0 r:vidro:d3dae0 w:tubos:b9d0dd:d2121d b:bojo',
    'Stade Bollaert-Delelis': 'f9 h22,24,22,22 n2 c84 ca r:chapa:dfe2e4 w:placas:e2001a:f5d210 x:cantos:d6dadd:6:8',
    'Allianz Riviera': 'f3.4 h25 n3 c88 i1 r:almofada:eff3f3 w:losango:e6eeee:b9a07a b:bojo',
    'Stade Louis II': 'f8 h17 n1 c66 r:lisa:e8dcc0 w:arcos:eadfc6:c98a5a x:arcos:D:e8dcc0',
    'Roazhon Park': 'f9 h20 n2 c84 ca r:lisa:dfe3e6 w:placas:d2121d:17191d x:trel:e9edf0',
    'Stade Geoffroy-Guichard': 'f9 h25 n2 c86 i-1 r:chapa:c9ced1 w:placas:0a7d45:3a3f44 x:trel:e4e9e6',
    'Stade de France': 'f2.3 h34 n3 c92 i0 r:disco:c9d1d8 w:aberta:e3e7ea:6f7b86 x:agulhas:18:eef2f5',
    'Stade de la Beaujoire': 'f3 h22,24,18,18 n2 c74 i3 r:lisa:e6e8ea w:aberta:dcdcd6:7d8790 x:costelas:50:e2e2dc:4',
    /* Portugal */
    'Estádio da Luz': 'f3.2 h31,31,28,28 n3 c82 i3 r:vidro:dbe3e8 w:aberta:dcdfe2:d2121d x:arcos:FP:d2121d x:arcos:DE:d2121d',
    'Estádio do Dragão': 'f3 h28,28,22,22 n2 c86 i1 r:vidro:e4e9ee w:vidro:9db2c6:1f5fc4 x:anelx:eef2f5',
    'Estádio José Alvalade': 'f3 h26 n2 c84 i1 r:chapa:d9dee0 w:azulejo:0f7a45:f5d210 x:mastros:8:f5d210',
    'Estádio Municipal de Braga': 'f9 h27,27,0,0 n2 c86FP i0 r:lisa:c6c5bf w:pilares:bdbab2:8f8c84 x:cabos:d6dadd',
    'Estádio D. Afonso Henriques': 'f4 h20,23,18,18 n2 c74 r:lisa:e9ebec w:placas:e9ebec:17191d',
    'Estádio Nacional do Jamor': 'f2.4 h11,14,11,0 n1 c40P r:lisa:efeadb w:pilares:efeadb:d8d0ba',
    'Estádio do Marítimo': 'f9 h13,15,11,11 n1 c84 ca r:lisa:e6e9e8 w:liso:e9ece9:0f7a45',
    /* Holanda, Escócia, Turquia, Grécia e vizinhos */
    'Johan Cruyff Arena': 'f3.2 h32 n2 c125 i4 r:chapa:8d969e w:liso:c9ced2:59636c x:arcos:FP:eef1f3 x:espirais:4:c3c9ce',
    'Philips Stadion': 'f8 h22,26,22,22 n2 c86 i0 r:chapa:dfe2e5 w:vidro:a9b6c0:d2121d x:cantos:eceff1:6:9 x:trel:e6e9ec',
    'De Kuip': 'f3 h24 n2 c78 i-1 r:lisa:e4e6e8 w:aberta:8f98a0:3f474f x:tri:c9ced3 x:refl:4',
    'Parken Stadium': 'f9 h22,22,24,20 n2 c110 r:vidro:c9d6de w:arcos:e6dcc0:1a2f6a',
    'Rams Park': 'f4.6 h31 n3 c86 i0 r:lisa:cfd3d7 w:placas:a90432:fdb912 b:abre',
    'Şükrü Saracoğlu Stadium': 'f9 h26 n2 c84 i-1 r:chapa:dfe3e6 w:vidro:14264f:fde100 x:mastros:8:fde100',
    'Georgios Karaiskakis Stadium': 'f7 h22 n1 c86 i1 r:lisa:e6e8ea w:placas:d2121d:f2f2f2 x:escoras:d2121d:28',
    'Puskás Aréna': 'f2.7 h32 n3 c90 i0 r:lona:dfe3e6 w:canelada:c9ccce:8f9498 x:costelas:38:d6d8d9:6',
    'Fortuna Arena': 'f8 h17 n1 c86 r:chapa:c9ced2 w:placas:d2121d:e9e9e9',
    /* América do Sul */
    'La Bombonera': 'f7 h31,17,31,31 n3 c0 w:blocos:12307c:f5c518 x:predio:P:24:7:12307c x:refl:4',
    'Estadio Monumental': 'f2.6 h30 n3 c0 w:aneis:dcd8cf:c8102e x:refl:6 x:costelas:60:d6d2c8:2',
    'Monumental de Núñez': 'f2.6 h30 n3 c0 w:aneis:dcd8cf:c8102e x:refl:6 x:costelas:60:d6d2c8:2',
    'Estadio Presidente Perón': 'f2 h25 n2 c60 i1 r:chapa:9fd0ec w:aneis:74b9e6:f2f2f2 x:refl:4',
    'Libertadores de América': 'f8 h23,23,19,19 n2 c50P ca r:chapa:e6e6e6 w:listras:d3101c:f2f2f2 x:refl:4',
    'Estadio Gigante de Arroyito': 'f3 h21,24,21,21 n2 c50P r:chapa:e3e5e6 w:listras:1a3f9a:f5c518 x:refl:4',
    'Estadio José Amalfitani': 'f8 h27,24,20,20 n2 c60P r:chapa:e6e9ec w:liso:f2f2f2:1f4fa8 x:refl:4',
    'Estadio Jorge Luis Hirschi': 'f9 h17 n1 c70FP ca r:chapa:2b2f35 w:listras:d2121d:f2f2f2 x:refl:4',
    'Mario Alberto Kempes': 'f2.2 h23 n2 c66FP i1 r:lisa:e9ebec w:aneis:d6d2c8 x:refl:4',
    'Estadio Pedro Bidegain': 'f8 h20,22,20,20 n1 c60P ca r:chapa:dfe3e8 w:listras:1a2f6a:c4122e x:refl:4',
    'Estadio Tomás Adolfo Ducó': 'f2.8 h17 n1 c0 w:arcos:f2f2f2:d2121d x:torre:f2f2f2:32 x:refl:4',
    'Estadio Marcelo Bielsa': 'f8 h16,18,20,20 n1 c50P ca r:chapa:d6dadd w:listras:c8102e:17191d x:refl:4',
    'Estadio Centenario': 'f2.1 h20 n3 c0 w:liso:dcd7cb x:torre:efeade:62 x:refl:4',
    'Estadio Campeón del Siglo': 'f8 h16,19,16,16 n1 c50P r:chapa:3a3f46 w:listras:f5c518:17191d x:refl:4',
    'Gran Parque Central': 'f8 h15,19,15,17 n2 c50P r:chapa:dfe3e8 w:listras:f2f2f2:1f4fa8 x:refl:4',
    'Estadio Monumental David Arellano': 'f2.6 h15,19,15,15 n1 c0 w:liso:e9e9e9:17191d x:refl:4',
    'Estadio Nacional Julio Martínez Prádanos': 'f2.1 h17 n1 c40P r:lisa:e6e3da w:pilares:d6d1c4:b5b0a4 x:refl:4',
    'Estadio Monumental "U"': 'f2.8 h24 n2 c0 w:blocos:cdbb96:8a6f4e',
    'Estadio Hernando Siles': 'f2.4 h17,20,17,17 n2 c50P r:chapa:d9d6cc w:pilares:d9d1bd:8f6f4d x:refl:4',
    'Atanasio Girardot': 'f2.3 h16,20,16,16 n2 c70FP r:lisa:e6e8e6 w:aneis:dcd9cf:0f7a45 x:refl:4',
    'Pascual Guerrero': 'f2.3 h19 n2 c68 i1 r:lona:e9edf0 w:aneis:d9d5ca x:tri:e6eaed',
    'Metropolitano Roberto Meléndez': 'f2.3 h21 n2 c55P r:chapa:e6e6e2 w:aneis:dcd8cd:c8102e x:refl:4',
    'Estadio Rodrigo Paz Delgado': 'f3 h23 n3 c60FP r:lisa:e6e8ea w:placas:f2f2f2:17191d',
    'Estadio Monumental Banco Pichincha': 'f3 h26 n3 c0 w:liso:f5d210:17191d x:refl:6',
    'Estadio General Pablo Rojas': 'f3 h23 n2 c74 i0 r:lona:e9ecef w:listras:c8102e:1a2f6a',
    /* Arábia, Marrocos e sedes neutras */
    'King Abdullah Sports City': 'f2.3 h31 n3 c86 i-1 r:losango:e6dcc4 w:losango:e2d6ba:b89f6e b:bojo',
    'King Abdullah Sports City Stadium': 'f2.3 h31 n3 c86 i-1 r:losango:e6dcc4 w:losango:e2d6ba:b89f6e b:bojo',
    'Kingdom Arena': 'f8 h20 n2 c125 r:lisa:dfe3ea w:placas:1f4fd0:e9ecf2 x:led:2f6bff',
    'Al-Awwal Park': 'f8 h19 n1 c70 i1 r:lona:f4efdd w:pilares:e6d9b8:c9b784 x:led:f5d210',
    'Aramco Stadium': 'f2.6 h26 n2 c86 i1 r:onda:eef3f5 w:folha:e6eef1:4fa3c0 x:folhas:ffffff:30 b:bojo',
    'King Salman International Stadium': 'f2.4 h38 n3 c90 i0 r:lisa:b9ccb0 w:folha:dcd2b8:6f9a5e b:bojo',
    'Rei Fahd': 'f2.1 h20 n2 c84 i-2 r:lona:ffffff w:aneis:e6dcc4 x:tendas:24:ffffff',
    'Príncipe Moulay Abdellah': 'f2.7 h31 n3 c90 i0 r:lona:eef0f0 w:losango:e4e6e6:c8102e b:bojo x:led:e9e9e9',
    'Grand Stade de Tanger': 'f2.4 h31 n3 c84 i1 r:lona:f0f1ef w:pilares:e9e6dc:1f5fc4',
    'Grand Stade Hassan II': 'f2.4 h40 n4 c96 i3 r:onda:f3efe4 w:folha:e9e2d0:0f7a45 x:folhas:f4efe2:44 b:bojo',
    'Estadio Azteca': 'f2.5 h34 n3 c72 i-1 r:lisa:c9cbcc w:pilares:b5b0a6:d2121d x:costelas:56:bdb8ad:3',
    'MetLife Stadium': 'f3.4 h36 n4 c0 w:laminas:b9bfc4:7f878e b:abre x:coroa:c9ced2',
    'Parque Joaquim de Almeida Freitas': 'f9 h8,10,6,6 n1 c60P ca r:chapa:dfe3e0 w:liso:e6e9e6 x:refl:4',
  };
  const LADO = 'FPDE';
  /* quem não tem ficha segue o jeito dos estádios do seu país e do seu tamanho; o nome decide as variações */
  function padrao(e) {
    const v = (n, k = 0) => (e.id >>> (k * 3)) % n, h = Math.max(6.5, Math.sqrt(e.cap) / 9.4), lg = e.pais || '', c = e.cad[0].slice(1), c2 = (e.cad[1] || '#e9e9e9').slice(1), a = [];
    const g = /ENG/.test(lg) ? 'ing' : /GER|EUR/.test(lg) ? 'ale' : /ITA/.test(lg) ? 'ita' : /FRA/.test(lg) ? 'fra' : /ESP/.test(lg) ? 'esp' : /POR|SAU/.test(lg) ? 'por' : 'sul', H = (...m) => 'h' + m.map(q => (h * q).toFixed(1)).join(',');
    if (g === 'ing') a.push('f9 ca c84 i-1', H([.9, 1.25, 1][v(3)], 1.15, .95, [.85, 1.2][v(2, 1)]), `r:chapa:${['d9dde1', 'c7ccd1', 'e6eaee'][v(3, 2)]}`, `w:tijolo:${['a5553f', '8f4a38', 'b98a63'][v(3, 3)]}:${c}`, h > 17 ? 'x:trel:e6eaed' : 'x:refl:4');
    else if (g === 'ale') a.push(v(3) ? 'f8 c84' : 'f3.2 c78', H(1, 1.2, 1, 1), `r:chapa:${['cfd4d8', 'dfe3e6'][v(2)]}`, v(2, 1) ? `w:placas:${c}:${c2}` : `w:aberta:9aa2a9:${c}`, v(2, 2) ? 'x:escoras:c9ced3:36' : 'x:refl:4');
    else if (g === 'ita') a.push(v(3) ? 'f2.4' : 'f9 ca', 'c55P', H(.95, 1.2, .9, .9), 'r:chapa:dfe3e6', v(2, 1) ? `w:arcos:e6dcc8:${c}` : `w:aneis:d6d1c5:${c}`, 'x:refl:4');
    else if (g === 'esp' || g === 'por' || g === 'fra') a.push(['f8', 'f5', 'f9 ca'][v(3)], h > 15 ? 'c78' : v(2) ? 'c62FP' : 'c60P', H(1, 1.2, .85, .85), `r:chapa:${['e6e9ec', 'd9dde1'][v(2)]}`, [`w:placas:${c}:${c2}`, `w:liso:ebece8:${c}`, `w:pilares:dedbd2:${c}`][v(3, 1)], h > 15 ? '' : 'x:refl:4');
    else a.push(['f9 ca', 'f8 ca', 'f2.6', 'f3'][v(4)], v(3, 1) ? 'c55P' : 'c0', H(1, 1.25, [.85, 0, .9][e.cap < 16000 ? v(3, 2) : 0], .85), 'r:chapa:dfe3e6', [`w:liso:ecebe6:${c}`, `w:listras:${c}:${c2}`, `w:arcos:ebe6d8:${c}`][v(3, 3)], 'x:refl:4');
    return a.join(' ') + ` n${e.aneis}`;
  }
  const guarda = new Map();
  function de(e) {
    const k = e.nome + '|' + e.cap; if (guarda.has(k)) return guarda.get(k); const s = D[k] || D[e.nome] || padrao(e), a = { f: 4, h: [18, 18, 18, 18], n: e.aneis || 1, ca: 0, c: 0, cl: LADO, i: 0, r: ['chapa', '#dfe3e6'], w: ['liso', '#d9dbd8', e.cad[0]], b: '', x: [], ficha: !!(D[k] || D[e.nome]) }, cor = v => /^[0-9a-f]{6}$/.test(v) ? '#' + v : /^-?[\d.]+$/.test(v) ? +v : v;
    for (const q of s.split(' ')) { if (!q) continue; const p = q.split(':'); if (q === 'ca') a.ca = 1; else if (p.length > 1) { const v = p.slice(1).map(cor); if (p[0] === 'x') a.x.push(v); else if (p[0] === 'b') a.b = v[0]; else a[p[0]] = v[0] && p[0] === 'w' && !v[2] ? [v[0], v[1], e.cad[0]] : v; } else if (q[0] === 'h') { const v = q.slice(1).split(',').map(Number); a.h = v.length === 1 ? [v[0], v[0], v[0], v[0]] : v; } else if (q[0] === 'c') { const m = q.match(/^c(\d+)([FPDE]*)$/); a.c = m[1] / 100; a.cl = m[2] || LADO; } else a[q[0]] = +q.slice(1); }
    a.tem = n => a.x.find(q => q[0] === n); guarda.set(k, a); return a;
  }
  /* monta a forma: RX e RZ são meia largura e meia profundidade da borda de dentro; y é altura, z positivo é a frente */
  function monta(e, RX, RZ, o = {}) {
    const a = de(e), N = o.N || 128, G = {}, barras = [], blocos = [], hm = Math.max(...a.h), k = o.k || 1, exp = 2 / a.f, degraus = [], PI = Math.PI, base = 1.6;
    const dir = t => { const c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.pow(Math.abs(c), exp), Math.sign(s) * Math.pow(Math.abs(s), exp)]; }, /* o.fi: perto do campo o contorno acompanha as placas e só depois arredonda */ fi = Math.max(a.f, o.fi || 0), pt = (t, d, y) => { let u, v; if (fi === a.f) [u, v] = dir(t); else { const w = Math.max(0, Math.min(1, d / (hm * k * .8))), q = 2 / (fi + (a.f - fi) * w), c = Math.cos(t), s = Math.sin(t); u = Math.sign(c) * Math.pow(Math.abs(c), q); v = Math.sign(s) * Math.pow(Math.abs(s), q); } return [u * (RX + d), y, v * (RZ + d)]; };
    const sua = (t, l) => { const [u, v] = dir(t), w = Math.max(0, Math.min(1, (Math.abs(v) - Math.abs(u)) / .3 + .5)), s = w * w * (3 - 2 * w); return (v < 0 ? l[0] : l[1]) * s + (u > 0 ? l[2] : l[3]) * (1 - s); }, H = t => Math.max(.1, sua(t, a.h)) * k, P = t => H(t) * 1.12 + 4;
    const tem = t => { const [u, v] = dir(t); if (a.ca && Math.min(Math.abs(u), Math.abs(v)) > .875) return false; const l = Math.abs(v) > Math.abs(u) ? (v < 0 ? 0 : 1) : u > 0 ? 2 : 3; return a.h[l] > 0; }, coberto = t => { if (!a.c || !tem(t)) return false; const [u, v] = dir(t), l = Math.abs(v) > Math.abs(u) ? (v < 0 ? 'F' : 'P') : u > 0 ? 'D' : 'E'; return a.cl.includes(l); };
    const grupo = n => G[n] || (G[n] = { p: [], uv: [] }), tri = (g, q, uv) => { for (const i of [0, 1, 2, 2, 1, 3]) { g.p.push(...q[i]); g.uv.push(...uv[i]); } };
    /* ângulos: mais pontos onde o contorno faz curva */
    const ts = []; { const M = 1440, L = [0]; let ant = dir(0); for (let i = 1; i <= M; i++) { const q = dir(i / M * PI * 2), va = Math.hypot((q[0] - ant[0]) * RX, (q[1] - ant[1]) * RZ); L.push(L[i - 1] + va); ant = q; } let j = 0; for (let i = 0; i <= N; i++) { const s = L[M] * i / N; while (j < M && L[j] < s) j++; ts.push(j / M * PI * 2); } ts[N] = PI * 2; }
    const faixa = (n, d0, y0, d1, y1, rep, so = tem, v0 = 0, v1 = 1) => { const g = grupo(n); let u = 0; for (let i = 0; i < N; i++) { const t = ts[i], t2 = ts[i + 1], m = (t + t2) / 2, A = pt(t, d0(t), y0(t)), B = pt(t, d1(t), y1(t)), C = pt(t2, d0(t2), y0(t2)), E2 = pt(t2, d1(t2), y1(t2)), L = Math.hypot(E2[0] - B[0], E2[2] - B[2]), u2 = u + L / rep; if (so(m)) tri(g, [A, B, C, E2], [[u, v0], [u, v1], [u2, v0], [u2, v1]]); u = u2; } };
    /* arquibancada */
    faixa('muro', () => 0, () => 0, () => 0, () => base, 8); const n = a.n, vao = n > 1 ? 2.1 : 0, vaoD = 2.2, f = t => (H(t) - base - vao * (n - 1)) / n; let soma = 0; const pesos = Array.from({ length: n }, (_, i) => 1 + i * .16), tot = pesos.reduce((x, y) => x + y, 0), alt = [], ini = [], dep = [];
    for (let i = 0; i < n; i++) { const s0 = soma / tot, s1 = (soma + pesos[i]) / tot; soma += pesos[i]; const y0 = t => base + (H(t) - base - vao * (n - 1)) * s0 + vao * i, y1 = t => base + (H(t) - base - vao * (n - 1)) * s1 + vao * i, d0 = t => P(t) * i / n - (i ? vaoD : 0), d1 = t => P(t) * (i + 1) / n; const g = 'g' + Math.min(i, 3); degraus.push({ d0, d1, y0, y1 }); { const q = grupo(g); let u = 0; for (let j = 0; j < N; j++) { const t = ts[j], t2 = ts[j + 1], m = (t + t2) / 2, A = pt(t, d0(t), y0(t)), B = pt(t, d1(t), y1(t)), C = pt(t2, d0(t2), y0(t2)), E2 = pt(t2, d1(t2), y1(t2)), L = Math.hypot(C[0] - A[0], C[2] - A[2]), W = Math.hypot(d1(m) - d0(m), y1(m) - y0(m)); if (tem(m)) tri(q, [A, B, C, E2], [[u, 0], [u, W], [u + L, 0], [u + L, W]]); u += L; } } if (i < n - 1) { faixa('vao', d1, y1, d1, t => y1(t) + vao, 10); faixa('sacada', t => d1(t) - vaoD, y1, t => d1(t) - vaoD, t => y1(t) + vao, 12); } }
    /* parede de fora, com o perfil de cada um */
    const coroa = a.tem('coroa') ? 5 : 0, ha = t => H(t) + (a.c ? 1.4 : 1.2) + coroa, PF = { '': [[0, 2], [1, 2]], bojo: [[0, 0], [.18, 3.2], [.45, 5.4], [.72, 5], [.9, 3], [1, .6]], abre: [[0, -1], [.4, 1.6], [1, 6]], barril: [[0, 2], [.42, 2], [.5, 3.6], [.75, 3.4], [.92, 1.4], [1, -2.5]] }[a.b] || [[0, 2], [1, 2]];
    for (let i = 0; i + 1 < PF.length; i++) faixa('fach', t => P(t) + PF[i][1] * k, t => ha(t) * PF[i][0], t => P(t) + PF[i + 1][1] * k, t => ha(t) * PF[i + 1][0], 44, tem, PF[i][0], PF[i + 1][0]); const bt = PF[PF.length - 1][1] * k; faixa('topo', t => P(t) + bt, ha, t => P(t) - .8, ha, 20); faixa('topo', t => P(t) - .8, ha, t => P(t) - .8, H, 20);
    const pd = Math.max(...PF.map(q => q[1])) * k;
    /* fecho das pontas */
    { const g = grupo('fim'), perf = t => [[0, 0], [0, base], [P(t), H(t)], [P(t) + bt, ha(t)], ...PF.slice(0, -1).reverse().map(q => [P(t) + q[1] * k, ha(t) * q[0]])]; for (let i = 0; i < N; i++) { const m0 = (ts[(i + N - 1) % N] + (i ? ts[i] : PI * 2)) / 2, m1 = (ts[i] + ts[i + 1]) / 2; if (tem(m0) === tem(m1)) continue; const q = perf(ts[i]).map(([d, y]) => pt(ts[i], d, y)); for (let j = 1; j + 1 < q.length; j++) for (const w of [q[0], q[j], q[j + 1]]) { g.p.push(...w); g.uv.push(w[0] / 8, w[1] / 8); } } }
    /* cobertura */
    const folga = a.c ? 5.2 * k : 0, yt = t => ha(t) + folga, dentro = t => P(t) * (1 - a.c), yi = t => yt(t) + a.i * k; if (a.c) {
      const fora = t => P(t) + bt + (a.b ? 1 : 3) * k, on = a.r[0] === 'onda' ? t => Math.sin(t * 2 + .6) * hm * .13 : () => 0, y0 = t => yt(t) - 1 + on(t), y1 = t => yi(t) + on(t), mei = t => (fora(t) + dentro(t)) / 2, ym = t => (y0(t) + y1(t)) / 2 + (a.r[0] === 'chapa' ? .2 : 1.1) * k; faixa('teto', fora, y0, mei, ym, 30, coberto, 0, .5); faixa('teto', mei, ym, dentro, y1, 30, coberto, .5, 1); faixa('forro', fora, t => y0(t) - .5, mei, t => ym(t) - .6, 30, coberto, 0, .5); faixa('forro', mei, t => ym(t) - .6, dentro, t => y1(t) - .5, 30, coberto, .5, 1); faixa('beira', dentro, t => y1(t) - .9, dentro, y1, 30, coberto); faixa('testa', a.b ? t => P(t) + bt : fora, t => a.b ? ha(t) - .4 : y0(t) - 1.2, fora, y0, 30, coberto);
      if (!a.b) faixa('brisa', t => P(t) + bt, ha, t => P(t) + bt + .6, t => y0(t) - 1, 8, coberto);
    }
    /* enfeites de estrutura */
    const bar = (A, B, l, c, z) => barras.push([A, B, l * k, c, z || 0]), volta = (q, fn, s0 = 0) => { const L = []; let i = 0; for (let j = 0; j < q; j++) { const alvo = (j + s0) / q * N; i = Math.floor(alvo); const w = alvo - i, t = ts[i] * (1 - w) + ts[i + 1] * w; L.push(t); } L.forEach((t, j) => fn(t, j, L[(j + 1) % q] + (j + 1 === q ? PI * 2 : 0))); }, lados = s => [...s].map(l => LADO.indexOf(l));
    /* ponto corrido ao longo de um lado: s de -1 a 1 */
    const reta = (l, s, d, y) => l < 2 ? [s * (RX + d * .5), y, (l ? 1 : -1) * (RZ + d)] : [(l === 2 ? 1 : -1) * (RX + d), y, s * (RZ + d * .5)];
    for (const [q, ...v] of a.x) {
      if (q === 'costelas') volta(v[0], t => { if (!tem(t)) return; bar(pt(t, P(t) + 2 + v[2], 0), pt(t, P(t) + 2.4 + v[2] * .4, H(t) * .55), .9, v[1]); bar(pt(t, P(t) + 2.4 + v[2] * .4, H(t) * .55), pt(t, P(t) + 2, ha(t) + (a.c ? 3.6 : 1.5) * k), .9, v[1]); });
      else if (q === 'folhas') volta(v[1], t => { if (!tem(t)) return; let ant = null; const L = [...PF.map(([y, d]) => [P(t) + d * k + .5, ha(t) * y]), ...(coberto(t) ? [[P(t) + 1, yt(t) + .2], [(P(t) + dentro(t)) / 2, (yt(t) + yi(t)) / 2 + 1.7], [dentro(t), yi(t) + .8]] : [])]; for (const z of L) { const w = pt(t, z[0], z[1]); if (ant) bar(ant, w, .55, v[0]); ant = w; } });
      else if (q === 'anelx') volta(56, (t, i, t2) => { if (!coberto(t) || !coberto(t2 % (PI * 2))) return; const A = pt(t, P(t) + pd + 2, yt(t) + 1.6), B = pt(t2, P(t2) + pd + 2, yt(t2) + 1.6), C = pt(t, P(t) + pd + 1.4, yt(t) - 2.6), E2 = pt(t2, P(t2) + pd + 1.4, yt(t2) - 2.6); bar(A, B, .7, v[0]); bar(C, E2, .55, v[0]); bar(i % 2 ? A : C, i % 2 ? E2 : B, .35, v[0]); });
      else if (q === 'tri') volta(44, (t, i, t2) => { if (!coberto(t)) return; const A = pt(t, P(t) + 1, yt(t) + 1.2), B = pt(t, dentro(t) + 1, yi(t) + 1.4), C = pt(t2, P(t2) + 1, yt(t2) + 1.2); bar(A, B, .4, v[0]); bar(B, C, .3, v[0]); });
      else if (q === 'escoras') volta(v[1], t => { if (coberto(t)) { bar(pt(t, P(t) + 2, H(t) * .12), pt(t, P(t) + 5.5, yt(t) - .8), .8, v[0]); bar(pt(t, P(t) + 5.5, yt(t) - .6), pt(t, dentro(t) + 2, yi(t) + 1.6), .5, v[0]); } });
      else if (q === 'laminas3') volta(v[1], t => { bar(pt(t, P(t) + 3, 0), pt(t, P(t) + 3.4, yt(t) + 1), 1.3, v[0]); bar(pt(t, P(t) + 3.4, yt(t) + 1.2), pt(t, dentro(t) - 1, yi(t) + 2.2), 1, v[0]); });
      else if (q === 'mastros') volta(v[0], t => { if (!tem(t)) return; const alto = v[0] > 14 ? 5 : hm * .5, A = pt(t, P(t) + pd + 5, 0), B = pt(t, P(t) + pd + (v[0] > 14 ? 5 : 1), yt(t) + alto * k), C = pt(t, dentro(t) + 1, yi(t) + .5), E2 = pt(t, P(t) + pd + 9, v[0] > 14 ? yt(t) * .4 : 0); bar(A, B, v[0] > 14 ? .6 : 1.2, v[1]); bar(B, C, .2, '#dfe4e8'); if (v[0] <= 14) { bar(B, E2, .25, '#dfe4e8'); for (const s of [-.09, .09]) bar(B, pt(t + s, dentro(t) + 2, yi(t) + .5), .2, '#dfe4e8'); } }, .5);
      else if (q === 'agulhas') volta(v[0], t => { const A = pt(t, P(t) + 6, 0), B = pt(t, P(t) + 5, yt(t) + 11 * k); bar(A, B, .9, v[1]); bar(B, pt(t, dentro(t) + 6, yi(t) + 1), .22, v[1]); bar(B, pt(t, P(t) - 6, yt(t) + 1), .22, v[1]); });
      else if (q === 'arcos') for (const l of lados(v[0])) { const d = a.c ? P([PI * 1.5, PI / 2, 0, PI][l]) * (1 - a.c) + 1 : 3, y = ha([PI * 1.5, PI / 2, 0, PI][l]) + folga, F = 26, al = hm * k * .42, w = s => reta(l, s * .98, d, y + a.i * k + (1 - s * s) * al), w2 = s => reta(l, s * .98, d + 2.6, y + a.i * k - 1.4 + (1 - s * s) * al); for (let i = 0; i < F; i++) { const s = -1 + i * 2 / F, s2 = s + 2 / F; bar(w(s), w(s2), .8, v[1]); bar(w2(s), w2(s2), .55, v[1]); bar(w(s), w2(s2), .3, v[1]); if (i && i % 2 === 0) bar(w(s), reta(l, s * .98, d + 1, y + a.i * k), .22, v[1]); } }
      else if (q === 'arco') { const F = 40, R = RX + hm * .9, al = hm * 2.6 * k, w = (s, g) => [s * R, Math.max(0, (1 - s * s)) * al + 1 + g, -(RZ + hm * .55) - (1 - s * s) * hm * .35 * k - g]; for (let i = 0; i < F; i++) { const s = -1 + i * 2 / F, s2 = s + 2 / F; bar(w(s, 0), w(s2, 0), 1.1, v[0]); bar(w(s, 2), w(s2, 2), 1.1, v[0]); bar(w(s, i % 2 * 2), w(s2, (i + 1) % 2 * 2), .45, v[0]); if (i > 6 && i < F - 6 && i % 2) { bar(w(s, 0), [s * RX * .9, hm * k + 6, -RZ - 4], .16, '#e6ebef'); } } }
      else if (q === 'trel') for (let l = 0; l < 4; l++) { const t = [PI * 1.5, PI / 2, 0, PI][l]; if (!coberto(t)) continue; const d = dentro(t) + 1.5, y = yi(t) + .3, F = 14; for (let i = 0; i < F; i++) { const s = -1 + i * 2 / F, s2 = s + 2 / F; bar(reta(l, s, d, y), reta(l, s2, d, y), .5, v[0]); bar(reta(l, s, d, y + 3.2 * k), reta(l, s2, d, y + 3.2 * k), .6, v[0]); bar(reta(l, i % 2 ? s : s2, d, y), reta(l, i % 2 ? s2 : s, d, y + 3.2 * k), .32, v[0]); } }
      else if (q === 'vigas') { const y = yt(PI / 2) + 3.4 * k, X = RX + P(0) * .92, Z = RZ + P(PI / 2) * .92, ex = 17 * k; for (const s of [-1, 1]) { bar([-X - ex, y, s * Z], [X + ex, y, s * Z], 4.2, v[0], 1); bar([s * X, y + 2.5 * k, -Z - ex * .6], [s * X, y + 2.5 * k, Z + ex * .6], 3.4, v[0], 1); } }
      else if (q === 'espirais') { const c = v[1], um = (x, z, alto, r) => { blocos.push(['cil', x, alto / 2, z, r, alto, r, 0, c]); for (let y = 1.6; y < alto; y += 2.6) blocos.push(['cil', x, y, z, r * 1.1, .8, r * 1.1, 0, '#8f897f']); }; if (a.tem('vigas')) for (const sx of [-1, 1]) for (const sz of [-1, 1]) um(sx * (RX + P(0) * .92), sz * (RZ + P(PI / 2) * .92), yt(PI / 2) + 4 * k, 5 * k); volta(v[0], t => { const w = pt(t, P(t) + pd + 5.5, 0); if (tem(t) && !(w[2] > 0 && Math.abs(w[0]) < 34)) um(w[0], w[2], ha(t) * (a.tem('vigas') ? .74 : .9), 3.8 * k); }, .5); }
      else if (q === 'cantos') for (const t of [.25, .75, 1.25, 1.75]) { const w = pt(t * PI, P(t * PI) * .72, 0), alto = yt(t * PI) + v[2] * k; blocos.push([v[0] === '#b0523c' ? 'caixa' : 'trama', w[0], alto / 2, w[2], v[1] * k * 1.3, alto, v[1] * k * 1.3, a.f < 7 ? -Math.sign(w[0] * w[2]) * PI / 4 : 0, v[0]]); }
      else if (q === 'colunas') for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (RX + P(0) * .9), z = sz * (RZ + P(PI / 2) * .9); blocos.push(['luz', x, v[1] * k / 2, z, 4 * k, v[1] * k, 4 * k, 0, v[0]]); for (const f2 of [.3, 1]) { bar([x, v[1] * k, z], [x * (1 - f2 * .5), yt(0), z], .22, '#cfd6db'); bar([x, v[1] * k, z], [x, yt(0), z * (1 - f2 * .5)], .22, '#cfd6db'); } }
      else if (q === 'portico') for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (RX + 5), z = sz * (RZ + P(PI / 2) * .5); for (const g of [0, 5]) bar([x + sx * g, 0, z], [x + sx * g, yt(PI / 2) - 1, z], 1.4, v[0]); }
      else if (q === 'torre') { blocos.push(['caixa', 0, v[1] / 2, -(RZ + P(PI * 1.5) + 4), 5 * k, v[1], 5 * k, 0, v[0]]); blocos.push(['caixa', 0, v[1], -(RZ + P(PI * 1.5) + 4), 7 * k, 1.4, 7 * k, 0, v[0]]); for (let y = v[1] * .55; y < v[1] - 4; y += 7) blocos.push(['caixa', 0, y, -(RZ + P(PI * 1.5) + 4), 8.5 * k, .7, 8.5 * k, 0, v[0]]); }
      else if (q === 'predio') { const l = LADO.indexOf(v[0]), t = [PI * 1.5, PI / 2, 0, PI][l], d = P(t) + pd + v[2] / 2 + 1, w = reta(l, 0, d, v[1] * k / 2), L = (l < 2 ? RX : RZ) * 1.5; blocos.push(['predio', w[0], w[1], w[2], l < 2 ? L : v[2] * k, v[1] * k, l < 2 ? v[2] * k : L, 0, v[3]]); }
      else if (q === 'tendas') volta(v[0], t => { const w = pt(t, P(t) * .62, yt(t) + 3), alto = hm * .85 * k; blocos.push(['tenda', w[0], w[1] + alto / 2 - 2, w[2], 9 * k, alto, 9 * k, 0, v[1]]); bar(pt(t, P(t) * .62, 0), [w[0], w[1] + alto, w[2]], .5, '#e6e9eb'); });
      else if (q === 'cabos') for (let i = 0; i < 24; i++) { const x = -RX + i * RX * 2 / 23, z = RZ + dentro(PI / 2), y = yi(PI / 2); bar([x, y, -z], [x, y - 1.6, 0], .16, v[0]); bar([x, y - 1.6, 0], [x, y, z], .16, v[0]); }
      else if (q === 'coroa') volta(64, (t, i, t2) => bar(pt(t, P(t) + bt, ha(t) + .4), pt(t2, P(t2) + bt, ha(t2) + .4), .9, v[0]));
    }
    /* refletores em torre */
    const luzes = [], rf = a.tem('refl'); if (rf) { const L = rf[1] > 4 ? [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]]; for (const [sx, sz] of L) { const t = Math.atan2(sz, sx), c = pt(sx ? t : sz * PI / 2, P(sx ? t : sz * PI / 2) + pd + (a.ca ? -P(t) * .4 : 5), 0); if (!sx && sz > 0) c[0] = RX * .72; const alto = (hm + 17) * k; bar([c[0], 0, c[2]], [c[0], alto, c[2]], 1, '#9aa3ad'); luzes.push([c[0], alto, c[2]]); } }
    const S = [PI * 1.5, PI / 2, 0, PI]; return { coberto, dentro, a, G, degraus, ts, tem, barras, blocos, luzes, H: hm * k, ht: hm * k + 1.4 + folga, PR: hm * k * 1.12 + 4, R: RX + Math.max(P(0), P(PI)) + pd, B: RZ + P(PI / 2) + pd + (a.x.some(q => q[0] === 'predio' && q[1] === 'P') ? a.tem('predio')[3] * k + 1 : 0), BF: RZ + P(PI * 1.5) + pd, pt, P, Hs: S.map(H) };
  }
  return { de, monta, D };
})();
if (typeof module !== 'undefined') module.exports = Arq;
