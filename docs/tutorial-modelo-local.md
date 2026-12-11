# Modelo local — de graça, sem fichinha

Tutorial simples da Sala de Agentes, conferido em 11/12/2026.

**Modelo local** é uma IA pequena que roda no seu próprio
computador ou celular. Depois de baixar o modelo, ela conversa e
faz resumo **sem chave de empresa e sem gastar fichinha de API**.

Ela não é igual às madames grandes. Modelo pequeno erra mais,
responde mais devagar e pode escrever português fraco. Serve para
conversa curta, rascunho, ideia e resumo sem gastar cota.

O motor que roda o modelo (WebLLM) é baixado de CDN só depois da
sua confirmação e a Sala confere a integridade dele por SHA-256
fixado antes de rodar: se o arquivo vier diferente do esperado,
nada executa. Os pesos do modelo vêm do Hugging Face.

## Limites de integridade, sem mentir

O hash fixado cobre **só o motor JavaScript** do WebLLM. Ele não
fecha a cadeia inteira:

- **Pesos, WASM, tokenizer e config** vêm do Hugging Face pelo
  próprio WebLLM. O WebLLM 0.2.89 aceita hash opcional para
  config, WASM e tokenizer, mas os modelos prontos do catálogo
  não trazem esses hashes e a Sala ainda não os fixa. Os
  fragmentos de pesos ficam fora desse mecanismo. Ou seja:
  hoje a Sala **não** confere hash de pesos/WASM/tokenizer.
- **Cache sem assinatura da Sala:** depois do download, os
  arquivos ficam no cache do navegador, sem assinatura da Sala.
  Uma extensão com permissão ampla ou um script comprometido na
  mesma origem pode alterar esse cache. Se desconfiar, use
  **Apagar cache**, baixe de novo e não use extensão estranha.
- **CSP não é prova de segurança:** para o motor conferido rodar,
  a página permite `blob:` e `'wasm-unsafe-eval'` na política de
  segurança. Isso é necessário para importar o motor verificado
  e compilar o WASM, mas também significa que um XSS na origem
  poderia abusar dessas permissões. CSP reduz dano; não substitui
  corrigir XSS nem torna download de terceiro confiável.
- **Hash conferido na rede real** em 11/12/2026 fora do CI
  (6.822.309 bytes, SHA-256 igual ao fixado). O CI usa mock e
  não toca rede, então ele sozinho não prova o arquivo servido
  hoje. A conferência repetível é manual:
  `node scripts/conferir-hash-webllm.mjs`.

Em celular fraco (ex.: 4 GB de RAM), modelo grande pode fazer o
Android fechar a aba de repente por falta de memória, sem aviso e
sem erro na tela. Comece pelo menor; se a aba morrer, esse modelo
não cabe no seu aparelho.

## Passo a passo na Sala

1. Toque no botão **“De graça, sem fichinha”**.
2. Escolha o modelo. Comece pelo **menor**. Modelo maior pode
   responder melhor, mas baixa mais, ocupa mais memória e pode
   travar aparelho fraco.
3. Veja o **tamanho do download** mostrado na tela. Download
   grande gasta internet, espaço e bateria. Em rede móvel, pense
   antes.
4. Confirme o download. Nada baixa sozinho: sem a sua
   confirmação, o modelo local não entra.
5. Espere baixar e carregar. A primeira vez demora mais.
6. Converse com a madame local ou peça o **resumo local** da
   conversa. Isso roda no aparelho e não chama API de empresa.
7. Para parar, use **Parar tudo**. Para liberar espaço, use
   **Apagar cache** do modelo local. Depois de apagar, usar de
   novo pede download outra vez.

## Offline de verdade?

Depois que o modelo baixou e ficou no cache do navegador, a
conversa local pode funcionar **offline**, sem conexão externa.

Atenção:

- baixar o modelo precisa de internet;
- limpar dados do navegador pode apagar o cache;
- trocar de navegador ou de aparelho pede download de novo;
- as outras madames com chave continuam chamando a empresa delas;
- demo e reprise gravada são outra coisa: não são modelo local.

## Privacidade, sem mentir

- O texto enviado à madame local fica no seu aparelho.
- O download mostra ao hospedeiro do arquivo o seu endereço de
  internet e qual modelo você baixou.
- Se você colocar madames de empresa na mesma conversa, o assunto
  e as falas vão para essas empresas, nos termos delas.
- Modelo local não torna o resto da Sala offline nem apaga chave
  guardada. Para chave, use **Apagar chaves guardadas**.

## Aparelho fraco

Celular com pouca memória pode ficar lento, esquentar, gastar
bateria ou fechar a aba. Isso não é promessa de funcionar em
todo aparelho.

Se travar:

1. pare a conversa;
2. apague o cache do modelo maior;
3. escolha o menor modelo;
4. feche outras abas e aplicativos;
5. tente uma conversa curta.

Num moto g15 ou aparelho parecido, trate como teste: só vale se
abrir, responder em português legível, parar quando mandar e
abrir de novo pelo cache. Sem esse teste no aparelho, ninguém
deve prometer que funciona nele.

## Opção no computador: Ollama

Quem tem computador pode rodar um modelo maior fora do navegador
com **Ollama** ou LM Studio e plugar na Sala em **Seu provedor
próprio**. Também não gasta fichinha de empresa, mas exige
instalar programa, baixar modelo e cuidar de rede local, CORS e
firewall.

Passo a passo completo:
[api-local-computador-celular.md](api-local-computador-celular.md).

Nunca abra a porta do modelo local para a internet. Servidor
local sem senha só em rede que você controla.

## Resumo rápido

- Botão: **De graça, sem fichinha**.
- Escolha: comece pelo menor modelo.
- Download: só com confirmação e tamanho na tela.
- Uso: conversa e resumo no aparelho, offline depois do cache.
- Espaço: **Apagar cache** libera, mas pede download de novo.
- Limite: modelo pequeno, aparelho fraco pode travar.
- Privacidade: texto local fica no aparelho; download e madames
  de empresa têm as regras deles.
