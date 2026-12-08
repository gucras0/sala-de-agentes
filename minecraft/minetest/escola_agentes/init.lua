-- Escola de Agentes — Minetest (Luanti)
-- Mesma escola do plugin de Minecraft: salas com agentes, câmera pra ver
-- elas interagindo, tarefa barata->forte, treino com reforço positivo
-- (partículas + som no acerto), prova, boletim e formatura.
-- Chave só do servidor (minetest.conf). Sem chave: demonstração dita.
-- Pra HTTP funcionar, em minetest.conf:
--   secure.http_mods = escola_agentes
--   escola_chave_gemini = ...   (etc., uma por provedor)

local storage = minetest.get_mod_storage()
local http = minetest.request_http_api and minetest.request_http_api()

local SALAS = {
  {nome="Matematica", agente="Aluna", provedor="gemini", modelo="gemini-2.5-flash-lite", nivel="barata"},
  {nome="Portugues", agente="Aluna de Linguas", provedor="chatgpt", modelo="gpt-4.1-nano", nivel="barata"},
  {nome="Ciencias", agente="Monitora", provedor="nvidia", modelo="meta/llama-3.3-70b-instruct", nivel="media"},
  {nome="Historia", agente="Aluna DeepSeek", provedor="deepseek", modelo="deepseek-chat", nivel="barata"},
  {nome="Artes", agente="Aluna Qwen", provedor="qwen", modelo="qwen-plus", nivel="barata"},
  {nome="Taiwan", agente="Aluna Breeze", provedor="breeze", modelo="MediaTek-Research/Breeze-7B-Instruct-v1_0", nivel="barata"},
  {nome="Geografia", agente="Monitora Grok", provedor="grok", modelo="grok-4-fast", nivel="media"},
  {nome="Informatica", agente="Monitora Kimi", provedor="kimi", modelo="kimi-k2-0905-preview", nivel="media"},
  {nome="Laboratorio", agente="Monitora GLM", provedor="glm", modelo="glm-4.6", nivel="media"},
  {nome="Academia Sinica", agente="Pesquisadora TAIDE", provedor="sinica", modelo="gemma-3-taide-12b-chat", nivel="media"},
  {nome="Professora", agente="Professora", provedor="claude", modelo="claude-sonnet-4-5", nivel="forte"},
}
local ENDPOINTS = {
  chatgpt = "https://api.openai.com/v1/chat/completions",
  nvidia = "https://integrate.api.nvidia.com/v1/chat/completions",
  claude = "https://api.anthropic.com/v1/messages",
  gemini = "https://generativelanguage.googleapis.com/v1beta/models",
  grok = "https://api.x.ai/v1/chat/completions",
  deepseek = "https://api.deepseek.com/chat/completions",
  qwen = "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
  kimi = "https://api.moonshot.ai/v1/chat/completions",
  glm = "https://open.bigmodel.cn/api/paas/v4/chat/completions",
  -- Taiwan: Breeze (MediaTek) e TAIDE (Academia Sinica) sao pesos abertos,
  -- sem API publica comercial: servidor proprio (vLLM/Ollama) compativel
  -- com OpenAI. Troque pelo endereco do seu servidor se nao for local.
  breeze = "http://localhost:11434/v1/chat/completions",
  sinica = "http://localhost:11434/v1/chat/completions",
}
local agentes, centros, cameras, volta = {}, {}, {}, {}
local FRASES = {
  "Presenca: estou aqui, aprendendo junto.",
  "Prever, explicar, conferir.",
  "Erro vira licao, sem vergonha.",
  "Aprender fazendo, um passo de cada vez.",
  "Espirito de familia: ninguem fica pra tras.",
}

local function chave(provedor)
  return minetest.settings:get("escola_chave_" .. provedor) or ""
end
local function alguma_chave()
  for _, s in ipairs(SALAS) do if chave(s.provedor) ~= "" then return true end end
  return false
end

minetest.register_entity("escola_agentes:agente", {
  initial_properties = {
    visual = "sprite", textures = {"escola_agente.png"},
    visual_size = {x=1.2, y=1.8}, collisionbox = {-0.35,0,-0.35,0.35,1.8,0.35},
    physical = true, collide_with_objects = false,
  },
  on_activate = function(self, staticdata)
    self.sala = staticdata
    if staticdata and staticdata ~= "" then
      agentes[staticdata] = self.object
      for _, s in ipairs(SALAS) do
        if s.nome == staticdata then
          self.object:set_nametag_attributes({text = s.agente .. " (" .. s.nivel .. ")"})
        end
      end
    end
  end,
  get_staticdata = function(self) return self.sala or "" end,
})

-- Reforço positivo: corações (partículas), som alegre e elogio específico.
local function reforco(pos, elogio)
  minetest.add_particlespawner({
    amount = 40, time = 1.2,
    minpos = vector.add(pos, {x=-1,y=1.2,z=-1}), maxpos = vector.add(pos, {x=1,y=2.6,z=1}),
    minvel = {x=-0.4,y=0.6,z=-0.4}, maxvel = {x=0.4,y=1.4,z=0.4},
    minexptime = 0.8, maxexptime = 1.6, minsize = 1.5, maxsize = 2.5,
    texture = "escola_agente.png", glow = 10,
  })
  minetest.sound_play("escola_reforco", {pos = pos, gain = 0.9, max_hear_distance = 40})
  minetest.chat_send_all("💚 Reforço positivo: " .. elogio)
end

local function dizer(sala, texto)
  local obj = agentes[sala.nome]
  if obj then obj:set_nametag_attributes({text = sala.agente .. ": " .. texto:sub(1, 56)}) end
end

local function construir(player)
  local base = vector.round(player:get_pos())
  local W, D, GAP = 11, 11, 2
  for i, sala in ipairs(SALAS) do
    local ox = base.x + ((i - 1) % 2) * (W + GAP)
    local oz = base.z + math.floor((i - 1) / 2) * (D + GAP)
    for x = 0, W - 1 do for z = 0, D - 1 do
      minetest.set_node({x=ox+x, y=base.y-1, z=oz+z}, {name="default:wood"})
      minetest.set_node({x=ox+x, y=base.y+5, z=oz+z}, {name="default:stonebrick"})
      local parede = x == 0 or z == 0 or x == W-1 or z == D-1
      for y = 0, 4 do
        local nome = "air"
        if parede then
          local janela = y >= 2 and y <= 3 and x > 1 and x < W-2 and (z == 0 or z == D-1)
          local porta = z == D-1 and x == math.floor(W/2) and y < 2
          nome = porta and "air" or janela and "default:glass" or "default:stonebrick"
        end
        minetest.set_node({x=ox+x, y=base.y+y, z=oz+z}, {name=nome})
      end
    end end
    for x = 2, W-3 do for y = 1, 3 do  -- quadro
      minetest.set_node({x=ox+x, y=base.y+y, z=oz+1}, {name="default:obsidian"})
    end end
    for x = 2, W-3, 2 do for z = 4, D-3, 2 do  -- carteiras
      minetest.set_node({x=ox+x, y=base.y, z=oz+z}, {name="default:wood"})
    end end
    minetest.set_node({x=ox+1, y=base.y, z=oz+2}, {name="default:bookshelf"})
    centros[sala.nome] = {x=ox+W/2, y=base.y, z=oz+D/2}
    cameras[sala.nome] = {x=ox+1.5, y=base.y+4.2, z=oz+D-1.5}
    local obj = minetest.add_entity({x=ox+W/2, y=base.y+0.1, z=oz+2.5},
      "escola_agentes:agente", sala.nome)
    if obj then agentes[sala.nome] = obj end
  end
  minetest.chat_send_player(player:get_player_name(),
    "🏫 Escola levantada: " .. #SALAS .. " salas. /escola camera tour")
  reforco(player:get_pos(), "Escola pronta!")
end

local function camera(player, arg)
  local nome = player:get_player_name()
  if not next(centros) then
    minetest.chat_send_player(nome, "Constrói a escola primeiro: /escola construir"); return
  end
  if arg == "sair" then
    if volta[nome] then player:set_pos(volta[nome]); volta[nome] = nil end
    player:set_physics_override({gravity=1, speed=1})
    minetest.chat_send_player(nome, "🎥 Câmera desligada, você voltou."); return
  end
  if not volta[nome] then volta[nome] = player:get_pos() end
  player:set_physics_override({gravity=0, speed=1})  -- flutua como câmera
  local function ir(sala)
    local cam, centro = cameras[sala.nome], centros[sala.nome]
    player:set_pos(cam)
    player:set_look_horizontal(math.atan2(-(centro.x-cam.x), centro.z-cam.z))
    player:set_look_vertical(-0.5)
    minetest.chat_send_player(nome, "🎥 " .. sala.nome .. " — " .. sala.agente)
  end
  if arg == "" or arg == "tour" then
    for i, sala in ipairs(SALAS) do minetest.after((i-1)*5, function() ir(sala) end) end
    minetest.after(#SALAS*5, function()
      minetest.chat_send_player(nome, "🎥 Tour acabou. /escola camera sair") end)
    return
  end
  for _, sala in ipairs(SALAS) do
    if sala.nome:lower() == arg:lower() then ir(sala); return end
  end
  minetest.chat_send_player(nome, "Sala não achei.")
end

-- IA (chave do servidor) ou demonstração dita
local function perguntar(sala, prompt, cb)
  local k = chave(sala.provedor)
  local local_sem_chave = sala.provedor == "breeze" or sala.provedor == "sinica"
  if (k == "" and not local_sem_chave) or not http then
    cb("[demonstração, sem chave] " .. sala.agente .. " responderia: " .. prompt:sub(1, 120))
    return
  end
  local url, body, headers
  if sala.provedor == "claude" then
    url = ENDPOINTS.claude
    body = minetest.write_json({model=sala.modelo, max_tokens=2048,
      messages={{role="user", content=prompt}}})
    headers = {"x-api-key: " .. k, "anthropic-version: 2023-06-01", "Content-Type: application/json"}
  elseif sala.provedor == "gemini" then
    url = ENDPOINTS.gemini .. "/" .. sala.modelo .. ":generateContent"
    body = minetest.write_json({contents={{parts={{text=prompt}}}}})
    headers = {"x-goog-api-key: " .. k, "Content-Type: application/json"}
  else
    url = ENDPOINTS[sala.provedor]
    body = minetest.write_json({model=sala.modelo,
      messages={{role="user", content=prompt}}})
    headers = {"Authorization: Bearer " .. k, "Content-Type: application/json"}
  end
  http.fetch({url=url, method="POST", data=body, extra_headers=headers, timeout=120},
    function(res)
      if not res.succeeded then cb(nil, "HTTP " .. tostring(res.code)); return end
      local data = minetest.parse_json(res.data)
      local texto
      if data and data.choices then texto = data.choices[1].message.content
      elseif data and data.content then texto = data.content[1].text
      elseif data and data.candidates then
        texto = data.candidates[1].content.parts[1].text end
      cb(texto, texto and nil or "resposta sem texto")
    end)
end

local function memoria()
  local m = storage:get_string("memoria")
  return m == "" and "" or "\n\nCaderno da escola (use):\n" .. m
end
local function bump(sala, ok)
  local t = "tentativas_" .. sala.nome
  storage:set_int(t, storage:get_int(t) + 1)
  if ok then local a = "acertos_" .. sala.nome
    storage:set_int(a, storage:get_int(a) + 1) end
end

local function classificar(texto)
  local score = 0
  if #texto > 600 then score = score + 1 end
  if texto:lower():match("arquitet") or texto:lower():match("refator")
     or texto:lower():match("seguran") or texto:lower():match("otimiz") then
    score = score + 2 end
  if score <= 0 then return 1 elseif score <= 2 then return 2 else return #SALAS end
end

local function tarefa(player, texto, idx)
  idx = idx or classificar(texto)
  local nome = player:get_player_name()
  if idx > #SALAS then
    minetest.chat_send_player(nome, "Nenhuma sala conseguiu."); return end
  local sala = SALAS[idx]
  dizer(sala, "Pensando: " .. texto)
  perguntar(sala, "Você é " .. sala.agente .. ", da sala " .. sala.nome
    .. ". Responda direto, em português." .. memoria() .. "\n\nTarefa: " .. texto,
    function(resposta, err)
      local ok = resposta and #resposta >= 20
      bump(sala, ok)
      if not ok then
        minetest.chat_send_player(nome, sala.nome .. " não deu conta ("
          .. tostring(err or "resposta curta") .. ") — próxima sala assume.")
        tarefa(player, texto, idx + 1); return
      end
      dizer(sala, resposta)
      minetest.chat_send_player(nome, "✅ " .. sala.nome .. " · " .. sala.agente .. ": " .. resposta)
      local obj = agentes[sala.nome]
      reforco(obj and obj:get_pos() or player:get_pos(),
        sala.agente .. " resolveu na sala " .. sala.nome .. " — acertou o caminho.")
    end)
end

local function treinar(player, tema)
  local nome = player:get_player_name()
  local aluna, prof = SALAS[1], SALAS[#SALAS]
  perguntar(aluna, "Explique em português, curto e direto: " .. tema .. memoria(),
    function(tentativa)
      minetest.chat_send_player(nome, aluna.agente .. ": " .. tostring(tentativa))
      dizer(aluna, tentativa or "")
      perguntar(prof, "Você é a professora. Comece pelo reforço positivo específico: "
        .. "o que a aluna acertou na tarefa/processo. Depois corrija e termine com "
        .. "linhas 'termo = significado' pro caderno.\nTema: " .. tema
        .. "\nTentativa:\n" .. tostring(tentativa), function(correcao)
          minetest.chat_send_player(nome, prof.agente .. ": " .. tostring(correcao))
          dizer(prof, correcao or "")
          local mem = storage:get_string("memoria")
          for linha in tostring(correcao):gmatch("[^\n]+") do
            if linha:find(" = ") and #linha < 160 then mem = mem .. "\n- " .. linha end
          end
          storage:set_string("memoria", mem)
          bump(aluna, true)
          local obj = agentes[aluna.nome]
          reforco(obj and obj:get_pos() or player:get_pos(),
            aluna.agente .. " tentou, ouviu a correção e guardou no caderno.")
        end)
    end)
end

local function prova(player, tema)
  local nome = player:get_player_name()
  local aluna, prof = SALAS[1], SALAS[#SALAS]
  tema = tema ~= "" and tema or "o caderno da escola"
  perguntar(prof, "Faça UMA pergunta curta de prova sobre: " .. tema .. memoria(),
    function(pergunta)
      minetest.chat_send_player(nome, "📝 Pergunta: " .. tostring(pergunta))
      perguntar(aluna, "Responda curto e direto:\n" .. tostring(pergunta) .. memoria(),
        function(resposta)
          minetest.chat_send_player(nome, "Resposta: " .. tostring(resposta))
          perguntar(prof, "Corrija com reforço positivo específico primeiro. "
            .. "Termine com 'NOTA: X' de 0 a 10.\nPergunta: " .. tostring(pergunta)
            .. "\nResposta: " .. tostring(resposta), function(correcao)
              minetest.chat_send_player(nome, "Correção: " .. tostring(correcao))
              local nota = tonumber(tostring(correcao):match("NOTA:%s*(%d+)")) or 0
              storage:set_int("provas", storage:get_int("provas") + 1)
              storage:set_float("soma_notas", storage:get_float("soma_notas") + nota)
              bump(aluna, nota >= 7)
              if nota >= 7 then
                local obj = agentes[aluna.nome]
                reforco(obj and obj:get_pos() or player:get_pos(),
                  aluna.agente .. " tirou " .. nota .. " na prova!")
              end
            end)
        end)
    end)
end

local function boletim(player)
  local nome = player:get_player_name()
  minetest.chat_send_player(nome, "🏫 Boletim da Escola de Agentes")
  for _, sala in ipairs(SALAS) do
    minetest.chat_send_player(nome, sala.nome .. ": "
      .. storage:get_int("acertos_" .. sala.nome) .. "/"
      .. storage:get_int("tentativas_" .. sala.nome) .. " acertos")
  end
  local provas = storage:get_int("provas")
  if provas > 0 then
    minetest.chat_send_player(nome, "Prova média: "
      .. string.format("%.1f", storage:get_float("soma_notas") / provas))
  end
end

local function formatura(player)
  local nome = player:get_player_name()
  local provas = storage:get_int("provas")
  local media = provas > 0 and storage:get_float("soma_notas") / provas or 0
  local acertos = storage:get_int("acertos_" .. SALAS[1].nome)
  if not (media >= 7 or acertos >= 3) then
    minetest.chat_send_player(nome, "Ainda não: média ≥ 7 ou 3 acertos. Média "
      .. string.format("%.1f", media) .. ", acertos " .. acertos); return
  end
  local livro = ItemStack("default:book_written")
  local meta = livro:get_meta()
  meta:set_string("title", "Diploma — Escola de Agentes")
  meta:set_string("author", "Rubik's Cube Human Rights")
  meta:set_string("text", "🎓 " .. SALAS[1].agente .. " formou-se na Escola de Agentes.\n"
    .. "Média: " .. string.format("%.1f", media) .. " · Acertos: " .. acertos
    .. "\n\nCaderno:\n" .. storage:get_string("memoria"))
  player:get_inventory():add_item("main", livro)
  reforco(player:get_pos(), SALAS[1].agente .. " se formou! Diploma entregue.")
  minetest.chat_send_all("🎓 " .. SALAS[1].agente .. " se formou na Escola de Agentes!")
end

minetest.register_chatcommand("escola", {
  params = "<construir|camera|tarefa|treinar|prova|boletim|formatura> [texto]",
  description = "Escola de agentes de IA",
  privs = {interact = true},
  func = function(nome, param)
    local player = minetest.get_player_by_name(nome)
    if not player then return false end
    local cmd, resto = param:match("^(%S+)%s*(.*)$")
    cmd = (cmd or ""):lower()
    if cmd == "construir" then construir(player)
    elseif cmd == "camera" then camera(player, resto)
    elseif cmd == "tarefa" then tarefa(player, resto)
    elseif cmd == "treinar" then treinar(player, resto)
    elseif cmd == "prova" then prova(player, resto)
    elseif cmd == "boletim" then boletim(player)
    elseif cmd == "formatura" then formatura(player)
    else
      minetest.chat_send_player(nome,
        "🏫 /escola construir|camera [tour|sair]|tarefa <texto>|treinar <tema>|prova|boletim|formatura"
        .. (alguma_chave() and "" or " (demonstração, sem chave)"))
    end
    return true
  end,
})

-- Interação automática: agentes olham um pro outro e falam pedagogia.
local timer = 0
minetest.register_globalstep(function(dtime)
  timer = timer + dtime
  if timer < 3.5 then return end
  timer = 0
  local lista = {}
  for _, s in ipairs(SALAS) do if agentes[s.nome] then lista[#lista+1] = s end end
  if #lista < 2 then return end
  local a = lista[math.random(#lista)]
  dizer(a, FRASES[math.random(#FRASES)])
  local obj = agentes[a.nome]
  if obj then
    minetest.add_particlespawner({
      amount = 6, time = 0.5,
      minpos = vector.add(obj:get_pos(), {x=-0.5,y=2,z=-0.5}),
      maxpos = vector.add(obj:get_pos(), {x=0.5,y=2.4,z=0.5}),
      minvel = {x=0,y=0.4,z=0}, maxvel = {x=0,y=0.8,z=0},
      minexptime = 0.6, maxexptime = 1.2, minsize = 1, maxsize = 1.8,
      texture = "escola_agente.png", glow = 8,
    })
  end
end)

minetest.log("action", "[escola_agentes] pronta: " .. #SALAS .. " salas"
  .. (alguma_chave() and "" or " (demonstração, sem chave)"))
