// Tutorial curto de chave por madame (11/12/2026).
// Lista de diretório é pista; vale a página oficial aberta no link.
// Custo/cartão muda: confira na conta antes de criar/pagar. Chave é
// senha: cole só no campo da Sala, nunca em chat, ticket ou print.
const T=(id,nome,url,custo,cartao,passos,campo,fonte='oficial/relato datado; conferir na conta')=>({id,nome,url,custo,cartao,passos,campo,fonte});
export const TUTORIAL_CHAVES=[
T('gemini','Madame Gemini (Google)','https://aistudio.google.com/apikey','grátis com cota','sem cartão','Conta Google → Get API key → Create API key → copiar.','API Madame Gemini'),
T('groq','Madame Groq','https://console.groq.com/keys','grátis com cota','sem cartão relatado','Entrar → API Keys → Create API Key → copiar.','API Madame Groq'),
T('sambanova','Madame SambaNova','https://cloud.sambanova.ai/','Free Tier relatado: 20 pedidos/dia por modelo, modelo Preview','sem cartão relatado','Entrar → API Keys → criar → copiar. Modelo atual: gpt-oss-120b. Direto do navegador pode falhar por CORS; use o campo SambaNova com relay.','Campo Madame SambaNova + relay'),
T('openrouter','Madame OpenRouter','https://openrouter.ai/keys','modelos :free com cota','sem cartão pros :free relatado','Entrar → Keys → Create Key → usar modelo :free.','Outras chaves / catálogo FreeLLMs'),
T('cloudflare','Madame Cloudflare','https://dash.cloudflare.com/profile/api-tokens','cota grátis diária','sem cartão pra cota relatado','Workers AI → Use REST API → Create Workers AI API Token; copiar token + Account ID.','API Cloudflare + Account ID'),
T('github','Madame GitHub Models','https://github.com/marketplace/models','grátis pra prototipar, com limite/preview','sem cartão relatado','Conta GitHub → Models → criar token com acesso a Models → copiar.','API GitHub Models'),
T('nvidia','Madame NVIDIA NIM','https://build.nvidia.com/models','trial/Free Endpoint','cadastro/verificação podem pedir; conferir','Abrir modelo → Get API Key → gerar nvapi-… → copiar.','API NVIDIA NIM'),
T('telekom','Madame Telekom','https://ai.t-systems.net/en','trial empresarial 5M tokens/3 meses relatado oficial','sem cartão no trial relatado','Cadastro AIFS → criar chave do trial → copiar.','API Telekom, prefixo telekom:'),
T('cerebras','Madame Cerebras','https://cloud.cerebras.ai/','trial/crédito','forma de pagamento pode ser exigida','Entrar → API Keys → criar; se pedir pagamento, pare e confira.','API Cerebras'),
T('aion','Madame Aion Labs','https://www.aionlabs.ai/app/api-keys/','cota grátis diária pequena','verificação de cartão relatada','Entrar → API Keys → criar → copiar.','API Aion Labs'),
T('cohere','Madame Cohere','https://dashboard.cohere.com/api-keys','trial grátis relatado','sem cartão relatado','Entrar → API Keys → Trial key → copiar. Uso pode ser não comercial.','Catálogo FreeLLMs'),
T('zai','Madame Z.ai / GLM','https://z.ai/','modelos Flash grátis relatados','sem cartão relatado','Entrar → API Keys → criar → copiar.','Catálogo FreeLLMs'),
T('llm7','Madame LLM7.io','https://token.llm7.io','token grátis relatado','sem cartão relatado','Pedir token grátis → copiar. Limite pode mudar.','Catálogo FreeLLMs'),
T('ollamacloud','Madame Ollama Cloud','https://ollama.com/','cota grátis relatada','cadastro; cartão conferir','Entrar → Settings/Keys → criar chave → copiar.','Catálogo FreeLLMs'),
T('kilo','Madame Kilo Code','https://app.kilo.ai/','modelos :free relatados','sem cartão relatado','Entrar → criar chave, se pedir → usar modelo :free.','Catálogo FreeLLMs'),
T('agnes','Madame Agnes AI','https://platform.agnes-ai.com/','cota/preço conferir','conferir na conta','Entrar no dashboard → API Keys → Generate → copiar.','Catálogo FreeLLMs'),
T('ovh','Madame OVHcloud','https://endpoints.ai.cloud.ovh.net/','teste grátis relatado; chave pode exigir projeto/pagamento','conferir','AI Endpoints → criar chave do projeto, se oferecer → copiar.','Catálogo FreeLLMs'),
T('modelscope','Madame ModelScope','https://modelscope.cn/my/myaccesstoken','cota relatada','cadastro/verificação podem barrar','Entrar → Access Token → criar → copiar.','Catálogo FreeLLMs'),
T('siliconflow','Madame SiliconFlow','https://cloud.siliconflow.com/','modelos grátis relatados','verificação pode barrar; conferir','Entrar → API Keys/Account AK → criar → copiar.','Catálogo FreeLLMs'),
T('chutes','Madame Chutes','https://chutes.ai/','sem free tier confirmado hoje','conferir','Entrar → API Keys → criar só se aceitar custo mostrado.','Catálogo FreeLLMs'),
T('glhf','Madame Glhf.chat','https://glhf.chat/','preço/limite oficial não conferido','conferir','Entrar → API Keys → criar só se aceitar custo mostrado.','Catálogo FreeLLMs'),
T('opencodezen','Madame OpenCode Zen','https://opencode.ai/','grátis pode valer só dentro do OpenCode','cadastro; conferir','Entrar → criar chave; outro cliente pode receber 403.','Catálogo FreeLLMs'),
T('qwen','Madame Qwen','https://modelstudio.console.alibabacloud.com/','trial de conta nova relatado','conferir região/conta','Alibaba Cloud internacional → Model Studio → API-KEY → Create.','API Qwen, prefixo qwen:'),
T('deepseek','Madame DeepSeek','https://platform.deepseek.com/api_keys','crédito inicial relatado; depois saldo pago','recarga pode exigir pagamento','Entrar → API Keys → Create → conferir saldo antes de chamar.','API Madame DeepSeek'),
T('xai','Madame Grok (xAI)','https://console.x.ai/','créditos podem existir; conferir conta','pagamento pode ser exigido','Entrar → API Keys → Create → conferir créditos/saldo.','API Madame Grok'),
T('watson','Madame IBM Watson','https://cloud.ibm.com/','trial/crédito conferir','conferir conta','IBM Cloud → watsonx → API key + Project ID.','Outras chaves: watson:CHAVE + Project ID'),
T('scaleway','Madame Scaleway','https://console.scaleway.com/','trial relatado','cartão pode ser exigido','Entrar → Generative APIs → API Keys → criar; conferir trial.','API Scaleway, prefixo scaleway:'),
T('fireworks','Madame Fireworks','https://fireworks.ai/','trial/crédito incerto','pré-pago pode ser exigido','Entrar → API Keys → criar; conferir saldo antes.','API Fireworks'),
T('minimax','Madame MiniMax','https://platform.minimax.io/','trial não garantido','recarga pode ser exigida','Entrar → API Keys → criar; conferir saldo/trial.','API MiniMax, prefixo minimax:'),
T('meta','Madame Meta / Muse Spark','https://dev.meta.ai/','⚠️ paga por uso (pay-as-you-go): US$ 1.25 entrada / US$ 0.15 cache / US$ 4.25 saída por 1M tokens, modelo muse-spark-1.3','pagamento/créditos na conta Meta; conferir','Dashboard dev.meta.ai → API keys → Create API key → copiar a chave LLM_… inteira. Docs: dev.meta.ai/docs/quickstart e dev.meta.ai/docs/authentication.','API Madame Meta / Muse Spark'),
T('claude','Família Madame Claude','https://console.anthropic.com/settings/keys','⚠️ paga, sem API grátis/trial self-serve relatado','crédito/pagamento','Console → API Keys → Create Key; mesma chave nos campos Claude, cada chamada gasta.','Campos Claude Fable/Opus/Sonnet/Haiku'),
T('chatgpt','Madame OpenAI','https://platform.openai.com/api-keys','⚠️ paga por uso/créditos','pagamento/créditos','Platform → API Keys → Create; conferir Billing/saldo. Assinatura ChatGPT não é saldo API.','API Madame OpenAI'),
T('mistral','Madame Mistral','https://console.mistral.ai/api-keys','⚠️ sem API grátis hoje relatado oficial','crédito pré-pago/plano','Console → API Keys → criar só com crédito/plano aceito.','API Mistral'),
T('huggingface','Madame Hugging Face','https://huggingface.co/settings/tokens','⚠️ sem crédito grátis hoje relatado oficial','crédito/PRO','Settings → Access Tokens → New token; conferir créditos.','API Hugging Face'),
T('perplexity','Madame Perplexity','https://www.perplexity.ai/settings/api','⚠️ paga, sem tier grátis relatado','crédito/pagamento','Settings → API → gerar chave; conferir saldo.','API Perplexity'),
T('kimi','Madame Kimi','https://platform.moonshot.ai/','⚠️ sem grátis relatado; recarga mínima','recarga/pagamento','Entrar → API Keys → Create; conferir saldo.','API Kimi, prefixo kimi:'),
T('ollama','Madame Ollama local','https://ollama.com/download','sem chave, roda no aparelho/computador','sem cartão','Instalar Ollama, baixar modelo e usar endereço local. No celular pode não rodar.','Outras chaves: ollama ou endereço local'),
T('custom','Seu provedor próprio','','custo do seu provedor','regra do seu provedor','Pegue endpoint HTTPS, modelo e chave no painel do seu provedor.','Seu provedor próprio'),
];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function filtrarTutorialChaves(termo=''){
  const q=String(termo).trim().toLowerCase();
  return q?TUTORIAL_CHAVES.filter(x=>[x.id,x.nome,x.custo,x.cartao,x.campo].join(' ').toLowerCase().includes(q)):TUTORIAL_CHAVES;
}
export function tutorialChavesHtml(termo=''){
  const itens=filtrarTutorialChaves(termo);
  if(!itens.length)return '<p>Nenhuma madame com esse nome. Apague a busca pra ver todas.</p>';
  return itens.map(x=>`<details class="tutorial-chave" data-tutorial-provider="${esc(x.id)}"><summary>🔑 ${esc(x.nome)} — ${esc(x.custo)}</summary><p><b>Cartão:</b> ${esc(x.cartao)}.</p><ol><li>${x.url?`Abra o site oficial: <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.url.replace('https://',''))}</a>.`:'Use o painel oficial do seu provedor.'}</li><li>${esc(x.passos)}</li><li>Copie e cole só em <b>${esc(x.campo)}</b>. Nunca em chat, ticket ou print.</li><li>Confira saldo/limite na conta e teste com teto 1. Se pedir cartão/pagamento que você não quer, pare.</li></ol><p><small>Fonte: ${esc(x.fonte)}. Conferido/registrado em 11/12/2026; limite e preço mudam.</small></p></details>`).join('');
}
export function montarTutorialChaves(raiz=document){
  const caixa=raiz.querySelector?.('#tutorial-chaves-lista'),busca=raiz.querySelector?.('#tutorial-chaves-busca');
  if(!caixa||caixa.dataset.montado)return false;
  caixa.dataset.montado='1';caixa.innerHTML=tutorialChavesHtml();
  busca?.addEventListener('input',()=>{caixa.innerHTML=tutorialChavesHtml(busca.value);});
  return true;
}
