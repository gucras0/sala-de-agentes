// Recorder puro do debate (labs107): contadores do benchmark sem
// DOM, storage nem rede. chat.js injeta resultado/erro; teste injeta
// mock. Requisição útil ≠ fala útil (batch 1 chamada/3 vozes =
// úteis 1, falas 3); vazio/formato/eco/cota/erro são desperdício
// separado; retomada conta à parte e dentro do teto.
import { novidadeFala } from './fichinhas.js?v=labs137';

export function criarRecorderDebate({inicio=Date.now()}={}){
  const estado={inicio,reqUteis:0,falasUteis:0,desperdicioCota:0,
    desperdicioErro:0,desperdicioEco:0,retomadas:0,erros:0,eco:false,
    promptChars:0,respostaChars:0,tokensReais:0,tokensCache:0,
    tokensPromptReais:0,tokensRespostaReais:0,chamadasComUso:0,
    chamadasLocais:0,tokensLocaisReais:0,promptCharsLocais:0,respostaCharsLocais:0,
    said:[],historicoNovidade:[]};
  const registrarVoz=(texto)=>{
    estado.historicoNovidade.push(novidadeFala(texto,estado.said));
    estado.said.push(texto);
  };
  return {
    estado,
    get said(){return estado.said;},
    get historicoNovidade(){return estado.historicoNovidade;},
    // Uso real da API quando informado; sem uso, chars p/ estimativa
    // rotulada (nunca mistura os dois na mesma chamada).
    registrarUso({uso=null,prompt='',texto='',local=false}={}){
      // Madame local à parte (labs119): geração no aparelho não é
      // requisição de API nem token cobrado; benchmark separa.
      if(local){ estado.chamadasLocais++;
        if(uso?.totalTokens!=null)estado.tokensLocaisReais+=uso.totalTokens;
        else{ estado.promptCharsLocais+=String(prompt||'').length;
          estado.respostaCharsLocais+=String(texto||'').length; }
        return; }
      if(uso?.totalTokens!=null){
        estado.tokensReais+=uso.totalTokens;
        estado.tokensCache+=uso.cachedTokens||0;
        estado.tokensPromptReais+=uso.promptTokens||0;
        estado.tokensRespostaReais+=uso.respostaTokens||0;
        estado.chamadasComUso++;
      }else{
        estado.promptChars+=String(prompt||'').length;
        estado.respostaChars+=String(texto||'').length;
      }
    },
    registrarEco(){estado.eco=true;estado.desperdicioEco++;},
    // Vazio ou batch sem formato: desperdício, nunca útil. Texto cru
    // do formato quebrado entra no histórico (foi mostrado), sem
    // contar fala útil.
    registrarDesperdicioFormato({texto=''}={}){
      estado.desperdicioErro++;
      if(String(texto||'').trim())registrarVoz(texto);
    },
    registrarUtil(vozes=[]){
      estado.reqUteis++;
      for(const v of vozes){estado.falasUteis++;registrarVoz(v.texto);}
    },
    registrarErro(classe){ // 'cota' | outro
      estado.erros++;
      if(classe==='cota')estado.desperdicioCota++;else estado.desperdicioErro++;
    },
    registrarRetomada(){estado.retomadas++;},
    // Campos prontos p/ registroDebate (benchmark-debate.js).
    snapshot(agora=Date.now()){
      return {uteis:estado.reqUteis,falasUteis:estado.falasUteis,
        desperdicioCota:estado.desperdicioCota,
        desperdicioErro:estado.desperdicioErro,
        desperdicioEco:estado.desperdicioEco,
        retomadas:estado.retomadas,promptChars:estado.promptChars,
        respostaChars:estado.respostaChars,tokensReais:estado.tokensReais,
        tokensCache:estado.tokensCache,
        tokensPromptReais:estado.tokensPromptReais,
        tokensRespostaReais:estado.tokensRespostaReais,
        chamadasComUso:estado.chamadasComUso,chamadasLocais:estado.chamadasLocais,
        tokensLocaisReais:estado.tokensLocaisReais,promptCharsLocais:estado.promptCharsLocais,
        respostaCharsLocais:estado.respostaCharsLocais,
        tempoMs:Math.max(0,agora-estado.inicio),
        novidades:[...estado.historicoNovidade],
        erros:estado.erros,eco:estado.eco};
    },
  };
}
