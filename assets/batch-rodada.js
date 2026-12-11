// Batch opcional (Anthropic 11/12/2026): UMA chamada gera a rodada
// inteira, vozes separadas. Economiza requisição (cota é por
// requisição/dia); "mesmo resultado" é hipótese até medir 3×.
// Honesto: quem gera é uma madame só — as outras vozes são
// representadas por ela, não são as outras empresas falando.
// Sem burlar cota: teto, Parar tudo e cota-morta intactos; a
// madame que chama roda entre empresas a cada rodada (bolsos).
export function instrucaoBatch(nomes=[]){
  const lista=(nomes||[]).filter(Boolean);
  return '\n\n=== MODO BATCH: RODADA INTEIRA NUMA CHAMADA ===\n'
    +'Você gera sozinha a rodada inteira, uma fala por madame, nesta ordem: '+lista.join(' · ')+'.\n'
    +'Cada fala começa EXATAMENTE com uma linha "=== NOME ===" usando o nome dela, e nada antes da primeira.\n'
    +'Cada voz discorda ou constrói sobre a anterior, sem eco; fato×hipótese×opinião.\n'
    +'Só a última fala termina com a linha CONCLUSAO no formato já pedido.';
}
export function parseBatch(texto,nomes=[]){
  const lista=(nomes||[]).filter(Boolean);
  const bruto=String(texto||'');
  const partes=[];
  const re=/^===\s*(.+?)\s*===\s*$/gm;
  let m,ultimo=null;
  while((m=re.exec(bruto))){
    if(ultimo)partes.push({nome:ultimo.nome,texto:bruto.slice(ultimo.fim,m.index).trim()});
    ultimo={nome:m[1].trim(),fim:re.lastIndex};
  }
  if(ultimo)partes.push({nome:ultimo.nome,texto:bruto.slice(ultimo.fim).trim()});
  const validas=partes.filter(p=>p.texto&&lista.some(n=>n.toLowerCase()===p.nome.toLowerCase()));
  // Sem formato reconhecível: não inventa voz — volta null e quem
  // chamou mostra o texto cru como fala dela, sem chamada extra.
  if(validas.length<2)return null;
  return validas.map(p=>({nome:lista.find(n=>n.toLowerCase()===p.nome.toLowerCase()),texto:p.texto}));
}
// Quem chama a rodada batch: roda entre as madames (bolsos de
// empresas diferentes), pulando bloqueada/cota-morta sem gastar.
export function escolherBatch(total,rodada,disponivel){
  if(!(total>0))return -1;
  for(let i=0;i<total;i++){const idx=(rodada+i)%total;if(disponivel(idx))return idx;}
  return -1;
}
export function planejadasBatch(rodadas,teto){return Math.max(0,Math.min(+teto||0,+rodadas||0));}
