package br.rubikscube.escola;

import org.bukkit.Bukkit;
import org.bukkit.Color;
import org.bukkit.FireworkEffect;
import org.bukkit.GameMode;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.boss.BarColor;
import org.bukkit.boss.BarStyle;
import org.bukkit.boss.BossBar;
import org.bukkit.command.Command;
import org.bukkit.command.CommandSender;
import org.bukkit.configuration.ConfigurationSection;
import org.bukkit.configuration.file.YamlConfiguration;
import org.bukkit.entity.ArmorStand;
import org.bukkit.entity.EntityType;
import org.bukkit.entity.Firework;
import org.bukkit.entity.Player;
import org.bukkit.entity.Villager;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.BookMeta;
import org.bukkit.inventory.meta.FireworkMeta;
import org.bukkit.plugin.java.JavaPlugin;
import org.bukkit.scheduler.BukkitTask;
import org.bukkit.scoreboard.DisplaySlot;
import org.bukkit.scoreboard.Objective;
import org.bukkit.scoreboard.Scoreboard;

import java.io.File;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

/**
 * Escola de Agentes no Minecraft (Paper).
 * Salas de aula com agentes (villagers), câmera pra ver elas interagindo,
 * tarefa roteada barata->forte, treinamento aluna/professora com reforço
 * positivo (partículas + som no acerto), prova, boletim e formatura.
 * Chave só do servidor (config.yml). Sem chave: modo demonstração dito.
 */
public final class EscolaPlugin extends JavaPlugin {

    record Room(String nome, String agente, String provedor, String modelo, String nivel) {}

    private final List<Room> rooms = new ArrayList<>();
    private final Map<String, ProviderClient.Provider> providers = new HashMap<>();
    private final Map<String, Villager> agents = new HashMap<>();       // sala -> agente
    private final Map<String, ArmorStand> speech = new HashMap<>();    // sala -> balão
    private final Map<String, Location> roomCenters = new HashMap<>();
    private final Map<String, Location> cameraPoints = new HashMap<>();
    private final Map<UUID, Location> cameraReturn = new HashMap<>();
    private final Map<UUID, GameMode> cameraMode = new HashMap<>();
    private final Random random = new Random();
    private Location schoolOrigin;
    private BukkitTask idleTask;
    private BukkitTask tourTask;
    private YamlConfiguration data;
    private File dataFile;

    private static final String[] IDLE_LINES = {
        "Presença: estou aqui, aprendendo junto.",
        "Prever, explicar, conferir.",
        "Erro vira lição, sem vergonha.",
        "Aprender fazendo, um passo de cada vez.",
        "Espírito de família: ninguém fica pra trás.",
        "Simplicidade: direto ao ponto.",
        "Amor ao trabalho: capricho no caderno."
    };

    @Override public void onEnable() {
        saveDefaultConfig();
        loadConfigRooms();
        dataFile = new File(getDataFolder(), "dados.yml");
        data = YamlConfiguration.loadConfiguration(dataFile);
        if (getConfig().getBoolean("interacao-automatica", true)) startIdle();
        getLogger().info("Escola de Agentes pronta: " + rooms.size() + " salas"
                + (anyKey() ? "" : " (modo demonstração, sem chave no config.yml)"));
    }

    @Override public void onDisable() {
        if (idleTask != null) idleTask.cancel();
        if (tourTask != null) tourTask.cancel();
        saveData();
    }

    private void loadConfigRooms() {
        rooms.clear(); providers.clear();
        for (Map<?, ?> raw : getConfig().getMapList("salas")) {
            rooms.add(new Room(str(raw.get("nome")), str(raw.get("agente")),
                    str(raw.get("provedor")), str(raw.get("modelo")), str(raw.get("nivel"))));
        }
        ConfigurationSection sec = getConfig().getConfigurationSection("provedores");
        if (sec != null) for (String id : sec.getKeys(false)) {
            providers.put(id, new ProviderClient.Provider(
                    sec.getString(id + ".tipo", "openai"),
                    sec.getString(id + ".endpoint", ""),
                    sec.getString(id + ".chave", "")));
        }
    }

    private static String str(Object o) { return o == null ? "" : o.toString(); }
    private boolean anyKey() { return providers.values().stream().anyMatch(ProviderClient.Provider::hasKey); }
    private ProviderClient.Provider provider(Room r) {
        return providers.getOrDefault(r.provedor(), new ProviderClient.Provider("openai", "", ""));
    }

    // ---------- comandos ----------
    @Override public boolean onCommand(CommandSender sender, Command cmd, String label, String[] args) {
        if (!(sender instanceof Player player)) { sender.sendMessage("Só jogador dentro do mundo."); return true; }
        if (args.length == 0) { help(player); return true; }
        String rest = String.join(" ", java.util.Arrays.copyOfRange(args, 1, args.length)).trim();
        switch (args[0].toLowerCase()) {
            case "construir" -> { if (admin(player)) buildSchool(player); }
            case "camera", "câmera" -> camera(player, rest);
            case "tarefa" -> { if (admin(player)) task(player, rest); }
            case "treinar" -> { if (admin(player)) train(player, rest); }
            case "prova" -> { if (admin(player)) exam(player, rest); }
            case "boletim" -> reportCard(player);
            case "formatura" -> graduation(player);
            default -> help(player);
        }
        return true;
    }

    private boolean admin(Player p) {
        if (p.hasPermission("escola.admin")) return true;
        p.sendMessage("§cIsso gasta a chave do servidor: só operador (escola.admin).");
        return false;
    }

    private void help(Player p) {
        p.sendMessage("§e🏫 Escola de Agentes");
        p.sendMessage("§f/escola construir §7- levanta a escola onde você está");
        p.sendMessage("§f/escola camera [sala|tour|sair] §7- câmera pra ver elas interagindo");
        p.sendMessage("§f/escola tarefa <texto> §7- barata resolve, forte só se precisar");
        p.sendMessage("§f/escola treinar <tema> §7- aluna tenta, professora reforça");
        p.sendMessage("§f/escola prova [tema] §7- professora pergunta, aluna responde, nota 0-10");
        p.sendMessage("§f/escola boletim §7- notas por sala   §f/escola formatura §7- diploma + fogos");
        if (!anyKey()) p.sendMessage("§7Modo demonstração: sem chave no config.yml, respostas simuladas.");
    }

    // ---------- construção ----------
    private void buildSchool(Player player) {
        Location base = player.getLocation().getBlock().getLocation();
        schoolOrigin = base.clone();
        World w = base.getWorld();
        int roomW = 11, roomD = 11, gap = 2, cols = 2;
        for (int i = 0; i < rooms.size(); i++) {
            int cx = (i % cols) * (roomW + gap), cz = (i / cols) * (roomD + gap);
            buildRoom(w, base.clone().add(cx, 0, cz), roomW, roomD, rooms.get(i));
        }
        player.sendMessage("§a🏫 Escola levantada: " + rooms.size() + " salas. /escola camera tour pra ver elas interagindo.");
        reinforce(player.getLocation(), "Escola pronta!");
    }

    private void buildRoom(World w, Location origin, int width, int depth, Room room) {
        // piso, paredes com janela de vidro, teto, quadro negro, carteiras, estante
        for (int x = 0; x < width; x++) for (int z = 0; z < depth; z++) {
            set(w, origin, x, -1, z, Material.OAK_PLANKS);
            set(w, origin, x, 5, z, Material.QUARTZ_BLOCK);
            boolean wall = x == 0 || z == 0 || x == width - 1 || z == depth - 1;
            for (int y = 0; y < 5; y++) {
                if (!wall) { set(w, origin, x, y, z, Material.AIR); continue; }
                boolean window = y >= 2 && y <= 3 && x > 1 && x < width - 2 && (z == 0 || z == depth - 1);
                boolean door = z == depth - 1 && x == width / 2 && y < 2;
                set(w, origin, x, y, z, door ? Material.AIR : window ? Material.GLASS : Material.QUARTZ_BLOCK);
            }
        }
        for (int x = 2; x < width - 2; x++) for (int y = 1; y < 4; y++)
            set(w, origin, x, y, 1, Material.BLACK_CONCRETE); // quadro
        for (int x = 2; x < width - 2; x += 2) for (int z = 4; z < depth - 2; z += 2) {
            set(w, origin, x, 0, z, Material.OAK_STAIRS);
            set(w, origin, x, 0, z + 1, Material.OAK_SLAB);
        }
        set(w, origin, 1, 0, 2, Material.BOOKSHELF);
        set(w, origin, 1, 1, 2, Material.BOOKSHELF);
        set(w, origin, width - 2, 0, 2, Material.LECTERN);

        Location center = origin.clone().add(width / 2.0, 0, depth / 2.0);
        roomCenters.put(room.nome(), center);
        // câmera no canto alto, olhando pro centro da sala
        Location cam = origin.clone().add(1.5, 4.2, depth - 1.5);
        cam.setDirection(center.clone().add(0, 1, 0).subtract(cam).toVector());
        cameraPoints.put(room.nome(), cam);

        spawnAgent(room, origin.clone().add(width / 2.0, 0, 2.5));
        hologram(origin.clone().add(width / 2.0, 4.4, depth / 2.0),
                "§e" + room.nome() + " §7· " + room.agente() + " (" + room.nivel() + ")");
    }

    private void set(World w, Location o, int x, int y, int z, Material m) {
        w.getBlockAt(o.getBlockX() + x, o.getBlockY() + y, o.getBlockZ() + z).setType(m, false);
    }

    private void spawnAgent(Room room, Location at) {
        Villager old = agents.remove(room.nome());
        if (old != null) old.remove();
        Villager v = (Villager) at.getWorld().spawnEntity(at, EntityType.VILLAGER);
        v.setCustomName("§b" + room.agente());
        v.setCustomNameVisible(true);
        v.setProfession(switch (room.nivel()) {
            case "forte" -> Villager.Profession.LIBRARIAN;
            case "media" -> Villager.Profession.CARTOGRAPHER;
            default -> Villager.Profession.CLERIC;
        });
        v.setInvulnerable(true);
        v.setRemoveWhenFarAway(false);
        v.setPersistent(true);
        v.setCollidable(false);
        agents.put(room.nome(), v);
        ArmorStand balao = hologram(at.clone().add(0, 2.4, 0), "§f…");
        ArmorStand oldB = speech.put(room.nome(), balao);
        if (oldB != null) oldB.remove();
    }

    private ArmorStand hologram(Location at, String text) {
        ArmorStand a = (ArmorStand) at.getWorld().spawnEntity(at, EntityType.ARMOR_STAND);
        a.setVisible(false); a.setGravity(false); a.setMarker(true);
        a.setCustomName(text); a.setCustomNameVisible(true);
        a.setPersistent(false);
        return a;
    }

    private void say(Room room, String text) {
        ArmorStand b = speech.get(room.nome());
        if (b != null) {
            Villager v = agents.get(room.nome());
            if (v != null) b.teleport(v.getLocation().add(0, 2.4, 0));
            b.setCustomName("§f" + ProviderClient.trim(text.replaceAll("\\s+", " "), 56));
        }
    }

    // ---------- reforço positivo ----------
    /** Acerto: corações, notas musicais, som alegre e elogio específico. */
    private void reinforce(Location at, String praise) {
        World w = at.getWorld();
        w.spawnParticle(Particle.HEART, at.clone().add(0, 2, 0), 24, 0.7, 0.6, 0.7, 0.05);
        w.spawnParticle(Particle.NOTE, at.clone().add(0, 2.3, 0), 16, 0.8, 0.5, 0.8, 0.1);
        w.spawnParticle(Particle.HAPPY_VILLAGER, at.clone().add(0, 1.6, 0), 30, 0.9, 0.7, 0.9, 0.05);
        w.playSound(at, Sound.ENTITY_VILLAGER_YES, 1f, 1.2f);
        w.playSound(at, Sound.BLOCK_NOTE_BLOCK_PLING, 0.8f, 1.6f);
        w.playSound(at, Sound.ENTITY_PLAYER_LEVELUP, 0.5f, 1.4f);
        Bukkit.getOnlinePlayers().forEach(p -> {
            if (p.getWorld().equals(w) && p.getLocation().distance(at) < 40)
                p.sendMessage("§a💚 Reforço positivo: §f" + praise);
        });
    }

    private void gentleCorrection(Location at) {
        at.getWorld().spawnParticle(Particle.NOTE, at.clone().add(0, 2, 0), 6, 0.5, 0.4, 0.5, 0.05);
        at.getWorld().playSound(at, Sound.ENTITY_VILLAGER_NO, 0.6f, 1.1f);
    }

    // ---------- câmera ----------
    private void camera(Player player, String arg) {
        if (roomCenters.isEmpty()) { player.sendMessage("§cConstrói a escola primeiro: /escola construir"); return; }
        if (arg.equalsIgnoreCase("sair")) { exitCamera(player); return; }
        if (!cameraReturn.containsKey(player.getUniqueId())) {
            cameraReturn.put(player.getUniqueId(), player.getLocation().clone());
            cameraMode.put(player.getUniqueId(), player.getGameMode());
        }
        player.setGameMode(GameMode.SPECTATOR);
        if (arg.equalsIgnoreCase("tour") || arg.isBlank()) {
            List<Room> list = new ArrayList<>(rooms);
            int[] idx = {0};
            if (tourTask != null) tourTask.cancel();
            tourTask = Bukkit.getScheduler().runTaskTimer(this, () -> {
                if (!player.isOnline() || idx[0] >= list.size()) {
                    if (tourTask != null) tourTask.cancel();
                    if (player.isOnline()) player.sendMessage("§e🎥 Tour acabou. /escola camera sair pra voltar.");
                    return;
                }
                Room r = list.get(idx[0]++);
                Location cam = cameraPoints.get(r.nome());
                if (cam != null) {
                    player.teleport(cam);
                    player.sendMessage("§e🎥 " + r.nome() + " §7— " + r.agente() + " (" + r.modelo() + ")");
                }
            }, 0L, 100L);
            return;
        }
        Room room = rooms.stream().filter(r -> r.nome().equalsIgnoreCase(arg)).findFirst().orElse(null);
        if (room == null) { player.sendMessage("§cSala não achei. Salas: " + String.join(", ", roomCenters.keySet())); return; }
        player.teleport(cameraPoints.get(room.nome()));
        player.sendMessage("§e🎥 Câmera na sala " + room.nome() + ". /escola camera sair pra voltar.");
    }

    private void exitCamera(Player player) {
        if (tourTask != null) tourTask.cancel();
        Location back = cameraReturn.remove(player.getUniqueId());
        GameMode mode = cameraMode.remove(player.getUniqueId());
        if (mode != null) player.setGameMode(mode);
        if (back != null) player.teleport(back);
        player.sendMessage("§a🎥 Câmera desligada, você voltou.");
    }

    // ---------- interação automática ----------
    private void startIdle() {
        idleTask = Bukkit.getScheduler().runTaskTimer(this, () -> {
            if (agents.size() < 2) return;
            List<Room> list = new ArrayList<>(rooms);
            Room a = list.get(random.nextInt(list.size()));
            Room b = list.get(random.nextInt(list.size()));
            Villager va = agents.get(a.nome()), vb = agents.get(b.nome());
            if (va == null || vb == null || va.equals(vb)) return;
            va.lookAt(vb.getLocation().add(0, 1.6, 0));
            vb.lookAt(va.getLocation().add(0, 1.6, 0));
            say(a, IDLE_LINES[random.nextInt(IDLE_LINES.length)]);
            va.getWorld().spawnParticle(Particle.NOTE, va.getLocation().add(0, 2.1, 0), 4, 0.4, 0.3, 0.4, 0.05);
        }, 60L, 70L);
    }

    // ---------- IA ----------
    private CompletableFuture<String> askRoom(Room room, String prompt) {
        ProviderClient.Provider p = provider(room);
        if (!p.hasKey()) {
            return CompletableFuture.completedFuture(
                "[demonstração, sem chave] " + room.agente() + " responderia aqui: "
                + ProviderClient.trim(prompt.replaceAll("\\s+", " "), 120));
        }
        return CompletableFuture.supplyAsync(() -> {
            try { return ProviderClient.ask(p, room.modelo(), prompt); }
            catch (Exception e) { throw new RuntimeException(e.getMessage(), e); }
        });
    }

    private String memoryText() {
        List<String> mem = data.getStringList("memoria");
        return mem.isEmpty() ? "" : "\n\nCaderno da escola (use):\n- " + String.join("\n- ", mem);
    }

    private void bump(Room room, boolean success) {
        String base = "boletim." + room.nome() + ".";
        data.set(base + "tentativas", data.getInt(base + "tentativas") + 1);
        if (success) data.set(base + "acertos", data.getInt(base + "acertos") + 1);
        saveData();
    }

    private void task(Player player, String text) {
        if (text.isBlank()) { player.sendMessage("§c/escola tarefa <texto>"); return; }
        Classifier.Difficulty d = Classifier.classify(text);
        int start = Classifier.startRoom(d, rooms.size());
        player.sendMessage("§e📚 Dificuldade " + d + " — começa na sala " + rooms.get(start).nome()
                + " (" + rooms.get(start).nivel() + "), sobe sozinha se falhar.");
        BossBar bar = Bukkit.createBossBar("Escola trabalhando…", BarColor.YELLOW, BarStyle.SOLID);
        bar.addPlayer(player);
        tryRoom(player, text, start, bar);
    }

    private void tryRoom(Player player, String text, int idx, BossBar bar) {
        if (idx >= rooms.size()) {
            bar.removeAll();
            player.sendMessage("§cNenhuma sala conseguiu. Tarefa salva no caderno pra tentar de novo.");
            return;
        }
        Room room = rooms.get(idx);
        bar.setTitle(room.nome() + " · " + room.agente() + " pensando…");
        bar.setProgress((idx + 1.0) / rooms.size());
        say(room, "Pensando: " + text);
        Villager v = agents.get(room.nome());
        if (v != null) v.getWorld().spawnParticle(Particle.ENCHANT, v.getLocation().add(0, 2, 0), 20, 0.6, 0.6, 0.6, 0.1);
        String prompt = "Você é " + room.agente() + ", agente da sala " + room.nome()
                + " da Escola de Agentes. Responda direto, em português, sem enrolação."
                + memoryText() + "\n\nTarefa: " + text;
        askRoom(room, prompt).whenComplete((answer, err) -> Bukkit.getScheduler().runTask(this, () -> {
            boolean ok = err == null && answer != null && answer.trim().length() >= 20;
            bump(room, ok);
            if (!ok) {
                player.sendMessage("§7" + room.nome() + " não deu conta (" +
                        (err == null ? "resposta curta" : rootMsg(err)) + ") — próxima sala assume.");
                if (v != null) gentleCorrection(v.getLocation());
                tryRoom(player, text, idx + 1, bar);
                return;
            }
            bar.removeAll();
            say(room, answer);
            player.sendMessage("§a✅ " + room.nome() + " · " + room.agente() + ":\n§f" + answer);
            if (v != null) reinforce(v.getLocation(),
                    room.agente() + " resolveu na sala " + room.nome() + " — acertou o caminho, não só a resposta.");
        }));
    }

    private void train(Player player, String topic) {
        if (topic.isBlank()) { player.sendMessage("§c/escola treinar <tema>"); return; }
        Room student = rooms.get(0), teacher = rooms.get(rooms.size() - 1);
        player.sendMessage("§e🎓 Treinamento: " + student.agente() + " tenta, " + teacher.agente() + " reforça.");
        say(student, "Tentando: " + topic);
        askRoom(student, "Explique em português, curto e direto: " + topic + memoryText())
            .thenCompose(attempt -> {
                Bukkit.getScheduler().runTask(this, () -> {
                    say(student, attempt);
                    player.sendMessage("§b" + student.agente() + ": §f" + attempt);
                });
                return askRoom(teacher,
                    "Você é a professora. Comece pelo reforço positivo específico: o que a aluna acertou "
                    + "na tarefa/processo (não elogio vazio à pessoa). Depois corrija o que faltar e termine "
                    + "com linhas 'termo = significado' do que ela deve guardar no caderno.\nTema: " + topic
                    + "\nTentativa da aluna:\n" + attempt);
            })
            .whenComplete((correction, err) -> Bukkit.getScheduler().runTask(this, () -> {
                if (err != null) { player.sendMessage("§cTreinamento falhou: " + rootMsg(err)); return; }
                say(teacher, correction);
                player.sendMessage("§d" + teacher.agente() + ": §f" + correction);
                List<String> mem = new ArrayList<>(data.getStringList("memoria"));
                for (String line : correction.split("\n"))
                    if (line.contains(" = ") && line.length() < 160 && !mem.contains(line.trim()))
                        mem.add(line.trim());
                data.set("memoria", mem);
                bump(student, true);
                saveData();
                Villager v = agents.get(student.nome());
                if (v != null) reinforce(v.getLocation(),
                        student.agente() + " tentou, ouviu a correção e guardou no caderno. É assim que aprende.");
            }));
    }

    private void exam(Player player, String topic) {
        Room student = rooms.get(0), teacher = rooms.get(rooms.size() - 1);
        String theme = topic.isBlank() ? "o que está no caderno da escola" : topic;
        player.sendMessage("§e📝 Prova de " + theme + " — silêncio na sala!");
        askRoom(teacher, "Faça UMA pergunta curta de prova sobre: " + theme + memoryText())
            .thenCompose(q -> {
                Bukkit.getScheduler().runTask(this, () -> {
                    say(teacher, q);
                    player.sendMessage("§dPergunta: §f" + q);
                });
                return askRoom(student, "Responda a pergunta da prova, curto e direto:\n" + q + memoryText())
                    .thenCompose(a -> {
                        Bukkit.getScheduler().runTask(this, () -> {
                            say(student, a);
                            player.sendMessage("§bResposta: §f" + a);
                        });
                        return askRoom(teacher,
                            "Corrija com reforço positivo específico primeiro (o que acertou), depois o que faltar. "
                            + "Termine com uma linha exata 'NOTA: X' com X de 0 a 10.\nPergunta: " + q + "\nResposta: " + a);
                    });
            })
            .whenComplete((grading, err) -> Bukkit.getScheduler().runTask(this, () -> {
                if (err != null) { player.sendMessage("§cProva falhou: " + rootMsg(err)); return; }
                player.sendMessage("§dCorreção: §f" + grading);
                double grade = parseGrade(grading);
                String base = "boletim." + student.nome() + ".";
                data.set(base + "provas", data.getInt(base + "provas") + 1);
                data.set(base + "somaNotas", data.getDouble(base + "somaNotas") + grade);
                bump(student, grade >= 7);
                saveData();
                Villager v = agents.get(student.nome());
                if (v != null) {
                    if (grade >= 7) reinforce(v.getLocation(),
                            student.agente() + " tirou " + grade + " na prova — esforço que virou acerto.");
                    else gentleCorrection(v.getLocation());
                }
            }));
    }

    static double parseGrade(String text) {
        java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("NOTA:\\s*(\\d+(?:[.,]\\d+)?)", java.util.regex.Pattern.CASE_INSENSITIVE)
                .matcher(text == null ? "" : text);
        if (!m.find()) return 0;
        try { return Math.max(0, Math.min(10, Double.parseDouble(m.group(1).replace(',', '.')))); }
        catch (NumberFormatException e) { return 0; }
    }

    private static String rootMsg(Throwable e) {
        Throwable t = e;
        while (t.getCause() != null) t = t.getCause();
        return ProviderClient.trim(String.valueOf(t.getMessage()), 160);
    }

    // ---------- boletim e formatura ----------
    private void reportCard(Player player) {
        Scoreboard board = Bukkit.getScoreboardManager().getNewScoreboard();
        Objective obj = board.registerNewObjective("boletim", "dummy", "§e🏫 Boletim");
        obj.setDisplaySlot(DisplaySlot.SIDEBAR);
        player.sendMessage("§e🏫 Boletim da Escola de Agentes");
        for (Room r : rooms) {
            String base = "boletim." + r.nome() + ".";
            int tries = data.getInt(base + "tentativas"), hits = data.getInt(base + "acertos");
            int exams = data.getInt(base + "provas");
            double avg = exams == 0 ? 0 : data.getDouble(base + "somaNotas") / exams;
            String line = r.nome() + ": " + hits + "/" + tries + " acertos"
                    + (exams > 0 ? ", prova média " + String.format("%.1f", avg) : "");
            player.sendMessage("§f" + line);
            obj.getScore("§f" + r.nome() + " §a" + hits + "/" + tries).setScore(hits);
        }
        player.setScoreboard(board);
        List<String> mem = data.getStringList("memoria");
        player.sendMessage("§7Caderno: " + mem.size() + " termos guardados.");
    }

    private void graduation(Player player) {
        Room student = rooms.get(0);
        String base = "boletim." + student.nome() + ".";
        int exams = data.getInt(base + "provas");
        double avg = exams == 0 ? 0 : data.getDouble(base + "somaNotas") / exams;
        int hits = data.getInt(base + "acertos");
        if (!(avg >= 7 || hits >= 3)) {
            player.sendMessage("§7Ainda não: formatura pede média de prova ≥ 7 ou 3 acertos. "
                    + student.agente() + " tem média " + String.format("%.1f", avg) + " e " + hits + " acertos. "
                    + "Treina mais um pouco: /escola treinar <tema>");
            return;
        }
        ItemStack diploma = new ItemStack(Material.WRITTEN_BOOK);
        BookMeta meta = (BookMeta) diploma.getItemMeta();
        meta.setTitle("Diploma — Escola de Agentes");
        meta.setAuthor("Rubik's Cube Human Rights");
        meta.addPage("🎓 Diploma\n\n" + student.agente() + " formou-se na Escola de Agentes.\n\n"
                + "Média de prova: " + String.format("%.1f", avg) + "\nAcertos: " + hits + "\n\n"
                + "Presença, simplicidade, espírito de família — e aprender fazendo.\n\n"
                + "Caderno:\n- " + String.join("\n- ", data.getStringList("memoria")));
        diploma.setItemMeta(meta);
        player.getInventory().addItem(diploma);
        Location at = roomCenters.getOrDefault(student.nome(), player.getLocation());
        for (int i = 0; i < 5; i++) {
            Location fw = at.clone().add(random.nextInt(9) - 4, 6, random.nextInt(9) - 4);
            Firework f = (Firework) fw.getWorld().spawnEntity(fw, EntityType.FIREWORK_ROCKET);
            FireworkMeta fm = f.getFireworkMeta();
            fm.addEffect(FireworkEffect.builder().withColor(Color.YELLOW, Color.AQUA, Color.LIME)
                    .with(FireworkEffect.Type.BALL_LARGE).withFlicker().build());
            fm.setPower(1);
            f.setFireworkMeta(fm);
        }
        reinforce(at, student.agente() + " se formou! Diploma entregue.");
        Bukkit.broadcastMessage("§e🎓 " + student.agente() + " se formou na Escola de Agentes!");
    }

    private void saveData() {
        try { data.save(dataFile); }
        catch (Exception e) { getLogger().warning("Não salvou dados.yml: " + e.getMessage()); }
    }

    @Override public List<String> onTabComplete(CommandSender sender, Command cmd, String alias, String[] args) {
        if (args.length == 1)
            return List.of("construir", "camera", "tarefa", "treinar", "prova", "boletim", "formatura", "ajuda")
                    .stream().filter(s -> s.startsWith(args[0].toLowerCase())).toList();
        if (args.length == 2 && args[0].equalsIgnoreCase("camera")) {
            List<String> out = new ArrayList<>(List.of("tour", "sair"));
            out.addAll(roomCenters.keySet());
            return out;
        }
        return List.of();
    }
}
