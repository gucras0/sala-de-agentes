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
-- Informação do livro: OBRIGATÓRIA na obra. Cada IA constrói a sua camada
-- citando um trecho. Define com /escola livro <informação> (priv server)
-- ou escola_livro_info no minetest.conf. Sem livro, obra recusada.
local livro_info = storage:get_string("livro_info")
if livro_info == "" then livro_info = minetest.settings:get("escola_livro_info") or "" end
local function trechos_livro()
  local out = {}
  for parte in (livro_info or ""):gmatch("[^\n;]+") do
    local t = parte:gsub("^%s+", ""):gsub("%s+$", ""):gsub("%s+", " ")
    if #t >= 12 then out[#out+1] = #t > 140 and t:sub(1, 140) .. "…" or t end
  end
  if #out == 0 and livro_info and livro_info:match("%S") then out[1] = livro_info end
  return out
end
local function trecho_camada(camada)
  local t = trechos_livro()
  if #t == 0 then return "" end
  return t[(camada % #t) + 1]
end
local function fala_camada(fase, camada)
  return "Minha camada: " .. fase .. " · 📚 " .. trecho_camada(camada)
end
local obra_origem, obra_camera_pos, obra_centro
local cinema_geracao = 0
local ultimo_plano = {}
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
  if not next(centros) and arg ~= "obra" and arg ~= "cinema" and arg ~= "gostei" and arg ~= "nao" and arg ~= "sair" then
    minetest.chat_send_player(nome, "Constrói a escola primeiro: /escola construir"); return
  end
  if arg == "gostei" or arg == "nao" or arg == "não" then
    local plano = ultimo_plano[nome] or "órbita"
    local chave = "camera_" .. plano
    local peso = storage:get_float(chave)
    if peso == 0 then peso = 1 end
    peso = math.max(0.35, math.min(2.5, peso * (arg == "gostei" and 1.18 or 0.85)))
    storage:set_float(chave, peso)
    if arg == "gostei" then
      reforco(player:get_pos(),
        "Espectador reforçou o plano '" .. plano .. "' — a câmera aprendeu.")
    else
      minetest.chat_send_player(nome, "Anotado sem punição: '" .. plano
        .. "' aparece menos no próximo cinema. Peso " .. string.format("%.2f", peso))
    end
    return
  end
  if arg == "cinema" then
    if not obra_origem then
      minetest.chat_send_player(nome, "Sem obra ainda: /escola obra predio"); return
    end
    if not volta[nome] then volta[nome] = player:get_pos() end
    player:set_physics_override({gravity=0, speed=1})
    cinema_geracao = cinema_geracao + 1
    local geracao = cinema_geracao
    local planos = {
      {20, 26, 3, "dolly de entrada"}, {110, 22, 8, "órbita"},
      {200, 24, 18, "grua subindo"}, {300, 30, 12, "reveal final"},
      {340, 18, 26, "vista de cima"},
    }
    table.sort(planos, function(a, b)
      local pa = storage:get_float("camera_" .. a[4]); if pa == 0 then pa = 1 end
      local pb = storage:get_float("camera_" .. b[4]); if pb == 0 then pb = 1 end
      return pa > pb
    end)
    for i, plano in ipairs(planos) do
      minetest.after((i-1)*5, function()
        if geracao ~= cinema_geracao then return end
        local ang = math.rad(plano[1])
        local cam = {x=obra_centro.x+math.cos(ang)*plano[2],
          y=obra_origem.y+plano[3], z=obra_centro.z+math.sin(ang)*plano[2]}
        player:set_pos(cam)
        player:set_look_horizontal(math.atan2(-(obra_centro.x-cam.x), obra_centro.z-cam.z))
        player:set_look_vertical(-0.45)
        ultimo_plano[nome] = plano[4]
        minetest.chat_send_player(nome, "🎬 " .. plano[4]
          .. " (gostou? /escola camera gostei · não? /escola camera nao)")
      end)
    end
    minetest.after(#planos*5, function()
      if geracao == cinema_geracao then
        minetest.chat_send_player(nome, "🎬 Fim do plano. /escola camera sair")
      end
    end)
    return
  end
  if arg == "obra" then
    if not obra_camera_pos then
      minetest.chat_send_player(nome, "Sem obra ainda: /escola obra predio"); return
    end
    if not volta[nome] then volta[nome] = player:get_pos() end
    player:set_physics_override({gravity=0, speed=1})
    player:set_pos(obra_camera_pos)
    player:set_look_horizontal(math.atan2(-(obra_centro.x-obra_camera_pos.x),
      obra_centro.z-obra_camera_pos.z))
    player:set_look_vertical(-0.6)
    minetest.chat_send_player(nome, "🎥 Câmera na obra. /escola camera sair")
    return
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


-- Construção coletiva: elas construindo o mundo, camada por camada.
-- Cada camada é de um agente (rodízio). Sessão gravada pra salvar,
-- baixar pro computador, replay e MP4 na página de replay.
local MAT = {
  STONE_BRICKS="default:stonebrick", COBBLESTONE="default:cobble",
  QUARTZ_BLOCK="default:stonebrick", BRICKS="default:brick",
  SANDSTONE="default:sandstone", GLASS="default:glass",
  OAK_PLANKS="default:wood", OAK_LOG="default:tree", OAK_LEAVES="default:leaves",
  GLOWSTONE="default:meselamp", DARK_OAK_SLAB="default:wood",
  DARK_OAK_FENCE="default:fence_wood", OAK_FENCE="default:fence_wood",
  GRAVEL="default:gravel", GRASS_BLOCK="default:dirt_with_grass",
  POPPY="flowers:rose", DANDELION="flowers:dandelion_yellow",
  WATER="default:water_source", SAND="default:sand",
  DARK_OAK_PLANKS="default:wood", BOOKSHELF="default:bookshelf",
  LECTERN="default:bookshelf", ENCHANTING_TABLE="default:bookshelf",
  GOLD_BLOCK="default:goldblock",
}
local sessao_atual, sessao_salva, obra_geracao = nil, nil, 0

local function planta_obra(tipo)
  local blocos, camadas, vistos = {}, {}, {}
  local function add(fase, x, y, z, material)
    local chave = fase .. "@" .. y
    if not camadas[chave] then
      local n = 0; for _ in pairs(camadas) do n = n + 1 end
      camadas[chave] = n
    end
    local pos = x .. "," .. y .. "," .. z
    if vistos[pos] then
      local antigo = vistos[pos]  -- mesma posição: último bloco vence
      antigo.camada, antigo.fase, antigo.material = camadas[chave], fase, material
    else
      local bloco = {camada=camadas[chave], fase=fase, x=x, y=y, z=z, material=material}
      blocos[#blocos + 1] = bloco
      vistos[pos] = bloco
    end
  end
  local function arvore(ox, oz)
    for y = 0, 3 do add("natureza", ox, y, oz, "OAK_LOG") end
    for x = -2, 2 do for z = -2, 2 do for y = 4, 5 do
      if math.abs(x) + math.abs(z) < 4 then add("natureza", ox+x, y, oz+z, "OAK_LEAVES") end
    end end end
    add("natureza", ox, 6, oz, "OAK_LEAVES")
  end
  local function predio(ox, oz)
    local w, d, andares, pe = 13, 11, 3, 4
    for x = -1, w do for z = -1, d do
      add("fundação", ox+x, 0, oz+z,
        (x >= 0 and x < w and z >= 0 and z < d) and "STONE_BRICKS" or "COBBLESTONE")
    end end
    local paredes = {"QUARTZ_BLOCK", "BRICKS", "SANDSTONE"}
    for andar = 0, andares - 1 do
      local base, fase = 1 + andar * pe, (andar + 1) .. "º andar"
      if andar > 0 then
        for x = 1, w-2 do for z = 1, d-2 do add(fase, ox+x, base-1, oz+z, "OAK_PLANKS") end end
      end
      for y = 0, pe - 1 do
        for x = 0, w - 1 do for z = 0, d - 1 do
          local parede = x == 0 or z == 0 or x == w-1 or z == d-1
          if parede then
            local canto = (x == 0 or x == w-1) and (z == 0 or z == d-1)
            local porta = andar == 0 and z == d-1 and x == math.floor(w/2) and y < 2
            if not porta then
              local janela = (y == 1 or y == 2) and not canto
                and ((z == 0 or z == d-1) and x % 3 == 1 or z % 3 == 1)
              add(fase, ox+x, base+y, oz+z,
                canto and "STONE_BRICKS" or janela and "GLASS" or paredes[andar+1])
            end
          end
        end end
        add(fase, ox+math.floor(w/2), base+y, oz+math.floor(d/2), "OAK_LOG")
      end
      add(fase, ox+math.floor(w/2), base+pe-1, oz+math.floor(d/2)-2, "GLOWSTONE")
      add(fase, ox+math.floor(w/2), base+pe-1, oz+math.floor(d/2)+2, "GLOWSTONE")
    end
    local topo = 1 + andares * pe
    for x = -1, w do for z = -1, d do
      local beiral = x == -1 or z == -1 or x == w or z == d
      add("telhado", ox+x, topo, oz+z, beiral and "DARK_OAK_SLAB" or "QUARTZ_BLOCK")
    end end
    for x = 0, w-1 do for z = 0, d-1 do
      if x == 0 or z == 0 or x == w-1 or z == d-1 then
        add("telhado", ox+x, topo+1, oz+z, "DARK_OAK_FENCE")
      end
    end end
    for z = d+1, d+5 do
      add("jardim", ox+math.floor(w/2), 0, oz+z, "GRAVEL")
      add("jardim", ox+math.floor(w/2)-2, 0, oz+z, "GRASS_BLOCK")
      add("jardim", ox+math.floor(w/2)+2, 0, oz+z, "GRASS_BLOCK")
      if z % 2 == 0 then
        add("jardim", ox+math.floor(w/2)-2, 1, oz+z, "POPPY")
        add("jardim", ox+math.floor(w/2)+2, 1, oz+z, "DANDELION")
      end
    end
    arvore(ox-3, oz+d+3); arvore(ox+w+2, oz+d+3)
  end

  local function monumento()
    for degrau = 0, 2 do
      local r = 9 - degrau
      for x = -r, r do for z = -r, r do
        if math.max(math.abs(x), math.abs(z)) == r or degrau == 2 then
          add("escadaria", x+9, degrau, z+9, degrau == 2 and "QUARTZ_BLOCK" or "STONE_BRICKS")
        end
      end end
    end
    local base, altura = 3, 7
    for y = 0, altura - 1 do
      for x = 2, 16 do for z = 2, 16 do
        if x == 2 or z == 2 or x == 16 or z == 16 then
          local coluna = (x == 2 or x == 16) and (z == 2 or z == 16)
            or (x % 7 == 2 and (z == 2 or z == 16))
            or (z % 7 == 2 and (x == 2 or x == 16))
          local porta = z == 16 and x >= 8 and x <= 10 and y < 4
          if not porta then
            local janela = y >= 4 and y <= 5 and not coluna
            add("biblioteca", x, base+y, z,
              coluna and "QUARTZ_BLOCK" or janela and "GLASS" or "BOOKSHELF")
          end
        end
      end end
    end
    for x = 5, 13, 4 do for z = 5, 13, 4 do
      add("biblioteca", x, base, z, "LECTERN")
      add("biblioteca", x+1, base, z, "BOOKSHELF")
    end end
    add("biblioteca", 9, base, 9, "ENCHANTING_TABLE")
    for _, luz in ipairs({{4,4},{14,4},{4,14},{14,14}}) do
      add("biblioteca", luz[1], base+altura-1, luz[2], "GLOWSTONE")
    end
    for i = 0, 4 do
      local r = 8 - i
      for x = 9-r, 9+r do for z = 9-r, 9+r do
        if math.max(math.abs(x-9), math.abs(z-9)) == r or i == 4 then
          add("cúpula", x, base+altura+i, z, i % 2 == 0 and "QUARTZ_BLOCK" or "GOLD_BLOCK")
        end
      end end
    end
    for y = 0, 5 do
      add("obelisco", 9, base+altura+5+y, 9, y == 5 and "GLOWSTONE" or "QUARTZ_BLOCK")
    end
    arvore(-3, 20); arvore(21, 20)
  end
  if tipo == "monumento" then
    monumento()
  elseif tipo == "mundo" then
    for x = -2, 33 do for z = -2, 25 do add("terreno", x, -1, z, "GRASS_BLOCK") end end
    for x = 12, 21 do for z = 14, 23 do
      add("praça", x, 0, z, (x+z) % 2 == 0 and "STONE_BRICKS" or "COBBLESTONE")
    end end
    for x = 15, 18 do for z = 17, 20 do
      local borda = x == 15 or x == 18 or z == 17 or z == 20
      add("praça", x, 1, z, borda and "STONE_BRICKS" or "WATER")
    end end
    add("praça", 16, 2, 18, "STONE_BRICKS"); add("praça", 16, 3, 18, "WATER")
    predio(0, 0)
    -- casa
    local ox, oz, w, d = 24, 2, 7, 6
    for x = 0, w-1 do for z = 0, d-1 do add("casa", ox+x, 0, oz+z, "COBBLESTONE") end end
    for y = 1, 3 do for x = 0, w-1 do for z = 0, d-1 do
      if x == 0 or z == 0 or x == w-1 or z == d-1 then
        local porta = z == d-1 and x == math.floor(w/2) and y < 3
        if not porta then
          local janela = y == 2 and (x == 1 or x == w-2) and (z == 0 or z == d-1)
          add("casa", ox+x, y, oz+z, janela and "GLASS" or "OAK_PLANKS")
        end
      end
    end end end
    for i = 0, 3 do for x = -1+i, w-i do for z = -1, d do
      add("casa", ox+x, 4+i, oz+z, "DARK_OAK_PLANKS")
    end end end
    add("casa", ox+math.floor(w/2), 3, oz+math.floor(d/2), "GLOWSTONE")
    -- torre
    local tx, tz, r, altura = 26, 16, 3, 14
    for y = 0, altura do for x = -r, r do for z = -r, r do
      local dist2 = x*x + z*z
      if y == 0 and dist2 <= r*r then
        add("torre", tx+x, y, tz+z, "STONE_BRICKS")
      elseif dist2 <= r*r and dist2 > (r-1)*(r-1) then
        local porta = y >= 1 and y <= 2 and x == 0 and z == r
        local janela = y % 4 == 2 and x == 0 and (z == r or z == -r)
        if not porta then add("torre", tx+x, y, tz+z, janela and "GLASS" or "STONE_BRICKS") end
      end
    end end end
    for x = -r-1, r+1 do for z = -r-1, r+1 do
      if x*x + z*z <= (r+1)*(r+1) then add("torre", tx+x, altura+1, tz+z, "DARK_OAK_SLAB") end
    end end
    add("torre", tx, altura+2, tz, "GLOWSTONE")
    for x = 2, 8 do for z = 18, 23 do
      local borda = x == 2 or x == 8 or z == 18 or z == 23
      add("lago", x, 0, z, borda and "SAND" or "WATER")
    end end
    for _, poste in ipairs({{12,14},{21,14},{12,23},{21,23}}) do
      for y = 1, 3 do add("acabamento", poste[1], y, poste[2], "OAK_FENCE") end
      add("acabamento", poste[1], 4, poste[2], "GLOWSTONE")
    end
    arvore(10, 20); arvore(23, 12); arvore(4, 14)
  else
    predio(0, 0)
  end
  local lista = {}
  for _, b in pairs(blocos) do lista[#lista+1] = b end
  table.sort(lista, function(a, b)
    if a.camada ~= b.camada then return a.camada < b.camada end
    if a.y ~= b.y then return a.y < b.y end
    if a.x ~= b.x then return a.x < b.x end
    return a.z < b.z
  end)
  return lista
end

local function fim_da_obra(player, sessao, gravar)
  local nome = player:get_player_name()
  if gravar then
    sessao_salva = sessao
    for _, sala in ipairs(SALAS) do bump(sala, true) end
    local mem = storage:get_string("memoria")
    local termo = "obra coletiva = cada IA faz uma camada, ninguém constrói sozinho"
    if not mem:find(termo, 1, true) then storage:set_string("memoria", mem .. "\n- " .. termo) end
  end
  dizer(SALAS[#SALAS], "Obra pronta. Construir juntas também ensina.")
  reforco(obra_centro or player:get_pos(),
    "Obra coletiva pronta — cada IA colocou sua camada, o mundo subiu junto.")
  minetest.chat_send_player(nome,
    "🏗️ Obra pronta! /escola sessao salvar · /escola sessao replay · /escola sessao mp4")
end

local function animar_obra(player, planta, sessao, gravar)
  obra_geracao = obra_geracao + 1
  local geracao, idx, camada_atual = obra_geracao, 1, -1
  local inicio = minetest.get_us_time()
  local function passo()
    if geracao ~= obra_geracao then return end
    if idx > #planta then fim_da_obra(player, sessao, gravar); return end
    for _ = 1, 24 do
      if idx > #planta then break end
      local b = planta[idx]; idx = idx + 1
      local sala = SALAS[(b.camada % #SALAS) + 1]
      if b.camada ~= camada_atual then
        camada_atual = b.camada
        dizer(sala, fala_camada(b.fase, b.camada))
        local obj = agentes[sala.nome]
        if obj then obj:set_pos({x=obra_origem.x+b.x+2.5,
          y=obra_origem.y+math.max(1, b.y), z=obra_origem.z+b.z+2.5}) end
        minetest.chat_send_player(player:get_player_name(),
          "🏗️ Camada " .. (b.camada+1) .. " (" .. b.fase .. "): " .. sala.agente
          .. " · 📚 " .. trecho_camada(b.camada))
      end
      minetest.set_node({x=obra_origem.x+b.x, y=obra_origem.y+b.y, z=obra_origem.z+b.z},
        {name = MAT[b.material] or "default:stone"})
      if gravar then
        sessao.eventos[#sessao.eventos+1] = {
          t = math.floor((minetest.get_us_time() - inicio) / 1000),
          camada = b.camada, fase = b.fase, agente = sala.agente,
          x = b.x, y = b.y, z = b.z, material = b.material,
          fala = fala_camada(b.fase, b.camada), livro = trecho_camada(b.camada)}
      end
    end
    minetest.after(0.1, passo)
  end
  passo()
end

local function obra(player, arg)
  local nome = player:get_player_name()
  local tipo = (arg or ""):lower():gsub("prédio", "predio")
  if tipo == "parar" then
    obra_geracao = obra_geracao + 1
    minetest.chat_send_player(nome, "🏗️ Obra pausada. O que subiu, ficou."); return
  end
  if tipo ~= "predio" and tipo ~= "mundo" and tipo ~= "monumento" then
    minetest.chat_send_player(nome, "/escola obra <predio|mundo|monumento|parar>"); return
  end
  if #trechos_livro() == 0 then
    minetest.chat_send_player(nome, "📚 Sem livro, sem obra: cada IA constrói com a "
      .. "informação do livro, obrigatoriamente. Primeiro: /escola livro <informação do livro>")
    return
  end
  local planta = planta_obra(tipo)
  local base = vector.round(player:get_pos())
  local dir = player:get_look_dir()
  obra_origem = {x=base.x+math.floor(dir.x*8), y=base.y, z=base.z+math.floor(dir.z*8)}
  local largura = tipo == "mundo" and 34 or tipo == "monumento" and 19 or 15
  obra_centro = {x=obra_origem.x+largura/2, y=obra_origem.y+5, z=obra_origem.z+6}
  obra_camera_pos = {x=obra_origem.x+largura/2, y=obra_origem.y+16, z=obra_origem.z-14}
  sessao_atual = {tipo=tipo, criado=os.time()*1000, eventos={}}
  minetest.chat_send_player(nome, "🏗️ Obra coletiva: " .. tipo .. ", " .. #planta
    .. " blocos, uma IA por camada em rodízio. Cuidado: sobrescreve a área. "
    .. "/escola camera obra pra ver subindo.")
  animar_obra(player, planta, sessao_atual, true)
end

local function youtube_texto(sessao)
  local titulo = "As IAs construindo "
    .. (sessao.tipo == "mundo" and "o mundo" or sessao.tipo == "monumento" and "um monumento de livros" or "um prédio")
    .. " juntas 🏫 Escola de Agentes (Minecraft/Minetest)"
  return "TÍTULO\n" .. titulo .. "\n\nDESCRIÇÃO\n"
    .. "Onze IAs, uma escola, uma obra coletiva: cada agente constrói uma camada, "
    .. "ninguém constrói sozinho. Acerto ganha reforço positivo — corações, notas "
    .. "musicais e elogio do que acertou no processo.\n\n"
    .. "Sessão gravada no jogo (" .. #sessao.eventos .. " blocos) e virada MP4 "
    .. "pela página de replay, no computador da pessoa.\n\n"
    .. "Escola de Agentes (open-source, MIT):\n"
    .. "https://github.com/gucras0/sala-de-agentes/tree/main/minecraft\n"
    .. "Versão web: https://gucras0.github.io/sala-de-agentes/\n"
    .. "Replay/MP4: https://gucras0.github.io/sala-de-agentes/minecraft/replay.html\n\n"
    .. "Rubik's Cube Human Rights · Patreon: https://www.patreon.com/c/rubikscubehumanrights\n"
    .. "https://humanrights.bio.link/\n\n"
    .. "TAGS\nescola de agentes, minecraft, minetest, luanti, ia, agentes de ia, "
    .. "construção coletiva, reforço positivo, pedagogia marista, construtivismo, "
    .. "open source, rubik's cube human rights\n"
end

local function salvar_sessao(player)
  local nome = player:get_player_name()
  local sessao = sessao_salva or sessao_atual
  if not sessao or #sessao.eventos == 0 then
    minetest.chat_send_player(nome, "Nenhuma sessão gravada ainda: /escola obra predio")
    return false
  end
  local caminho = minetest.get_worldpath() .. "/escola-sessao.json"
  local f = io.open(caminho, "w")
  if not f then
    minetest.chat_send_player(nome, "Não consegui salvar em " .. caminho); return false
  end
  f:write(minetest.write_json({versao=1, tipo=sessao.tipo, criado=sessao.criado,
    escola="Escola de Agentes", blocos=sessao.eventos}))
  f:close()
  local fy = io.open(minetest.get_worldpath() .. "/escola-youtube.txt", "w")
  if fy then fy:write(youtube_texto(sessao)); fy:close() end
  minetest.chat_send_player(nome, "💾 Sessão salva: " .. caminho .. " ("
    .. #sessao.eventos .. " blocos). Baixe pro seu computador e abra no replay "
    .. "pra gerar o MP4.")
  return true
end

local function sessao_cmd(player, arg)
  local nome = player:get_player_name()
  arg = (arg or ""):lower()
  if arg == "salvar" then salvar_sessao(player)
  elseif arg == "replay" then
    local sessao = sessao_salva or sessao_atual
    if not sessao or #sessao.eventos == 0 or not obra_origem then
      minetest.chat_send_player(nome, "Sem sessão pra replay: /escola obra predio primeiro.")
      return
    end
    minetest.chat_send_player(nome, "🎥 Replay da sessão (" .. sessao.tipo
      .. "): câmera em /escola camera obra")
    animar_obra(player, sessao.eventos, sessao, false)
  elseif arg == "mp4" or arg == "baixar" then
    if salvar_sessao(player) then
      minetest.chat_send_player(nome, "🎬 Pra virar MP4 no seu computador: abra "
        .. "https://gucras0.github.io/sala-de-agentes/minecraft/replay.html , "
        .. "carregue o escola-sessao.json, aperte Gravar MP4 e baixe. "
        .. "Se o navegador não fizer MP4, baixa WebM e diz na tela.")
    end
  elseif arg == "youtube" then
    if salvar_sessao(player) then
      minetest.chat_send_player(nome, "▶️ Título e descrição em escola-youtube.txt "
        .. "(pasta do mundo) e na página do replay. Suba o MP4 na SUA conta: youtube.com/upload")
    end
  else
    minetest.chat_send_player(nome, "/escola sessao <salvar|replay|mp4|youtube>")
  end
end

minetest.register_chatcommand("escola", {
  params = "<construir|camera|obra|livro|sessao|tarefa|treinar|prova|boletim|formatura> [texto]",
  description = "Escola de agentes de IA",
  privs = {interact = true},
  func = function(nome, param)
    local player = minetest.get_player_by_name(nome)
    if not player then return false end
    local cmd, resto = param:match("^(%S+)%s*(.*)$")
    cmd = (cmd or ""):lower()
    if cmd == "construir" then construir(player)
    elseif cmd == "obra" then
      if minetest.check_player_privs(nome, {server=true}) then obra(player, resto)
      else minetest.chat_send_player(nome, "Obra sobrescreve a área: só quem tem priv server.") end
    elseif cmd == "livro" then
      if not minetest.check_player_privs(nome, {server=true}) then
        minetest.chat_send_player(nome, "Livro da obra: só quem tem priv server.")
      elseif resto == "" then
        minetest.chat_send_player(nome, #trechos_livro() > 0
          and "📚 Livro da obra: " .. trecho_camada(0)
          or "Sem livro ainda: /escola livro <informação do livro> — cada IA constrói com o livro, obrigatoriamente.")
      else
        livro_info = resto
        storage:set_string("livro_info", livro_info)
        minetest.chat_send_player(nome, "📚 Livro guardado (" .. #trechos_livro()
          .. " trechos). Agora /escola obra predio: cada IA constrói citando o livro.")
      end
    elseif cmd == "sessao" then sessao_cmd(player, resto)
    elseif cmd == "camera" then camera(player, resto)
    elseif cmd == "tarefa" then tarefa(player, resto)
    elseif cmd == "treinar" then treinar(player, resto)
    elseif cmd == "prova" then prova(player, resto)
    elseif cmd == "boletim" then boletim(player)
    elseif cmd == "formatura" then formatura(player)
    else
      minetest.chat_send_player(nome,
        "🏫 /escola construir|camera [tour|obra|cinema|gostei|nao|sair]|obra <predio|mundo|monumento|parar>|livro <informação>|sessao <salvar|replay|mp4|youtube>|tarefa <texto>|treinar <tema>|prova|boletim|formatura"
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
