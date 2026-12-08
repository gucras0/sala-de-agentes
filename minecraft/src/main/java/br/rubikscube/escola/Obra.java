package br.rubikscube.escola;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Planta da construção coletiva: as IAs construindo o mundo, bloco a bloco.
 * Planta determinística e com limite de tamanho (segurança do mundo):
 * cada camada (fase + altura) é entregue a um agente diferente, em rodízio,
 * pra obra ser coletiva de verdade — ninguém constrói sozinho.
 * Sem Bukkit aqui: dá pra testar a planta fora do servidor.
 */
public final class Obra {

    /** Um bloco da planta. Coordenadas relativas à origem da obra. */
    public record Bloco(int camada, String fase, int x, int y, int z, String material) {}

    public static final int MAX_BLOCOS = 6000;

    private Obra() {}

    /** Agente responsável por uma camada: rodízio entre todas as salas. */
    public static int agenteDaCamada(int camada, int totalAgentes) {
        if (totalAgentes <= 0) return 0;
        return Math.floorMod(camada, totalAgentes);
    }

    public static boolean tipoValido(String tipo) {
        return "predio".equals(tipo) || "mundo".equals(tipo) || "monumento".equals(tipo);
    }

    /** Planta completa, ordenada por camada (a ordem em que a obra sobe). */
    public static List<Bloco> planta(String tipo) {
        Planta p = new Planta();
        if ("mundo".equals(tipo)) mundo(p);
        else if ("monumento".equals(tipo)) monumento(p);
        else predio(p, 0, 0);
        return p.pronta();
    }

    // ---------- prédio: 3 andares, janelas, porta, telhado, jardim ----------
    private static void predio(Planta p, int ox, int oz) {
        int w = 13, d = 11, andares = 3, peDireito = 4;
        // fundação e calçada
        for (int x = -1; x <= w; x++) for (int z = -1; z <= d; z++)
            p.add("fundação", ox + x, 0, oz + z,
                    x >= 0 && x < w && z >= 0 && z < d ? "STONE_BRICKS" : "COBBLESTONE");
        String[] paredes = {"QUARTZ_BLOCK", "BRICKS", "SANDSTONE"};
        for (int andar = 0; andar < andares; andar++) {
            int base = 1 + andar * peDireito;
            String fase = (andar + 1) + "º andar";
            // laje do andar
            if (andar > 0) for (int x = 1; x < w - 1; x++) for (int z = 1; z < d - 1; z++)
                p.add(fase, ox + x, base - 1, oz + z, "OAK_PLANKS");
            for (int y = 0; y < peDireito; y++) {
                for (int x = 0; x < w; x++) for (int z = 0; z < d; z++) {
                    boolean parede = x == 0 || z == 0 || x == w - 1 || z == d - 1;
                    if (!parede) continue;
                    boolean canto = (x == 0 || x == w - 1) && (z == 0 || z == d - 1);
                    boolean porta = andar == 0 && z == d - 1 && x == w / 2 && y < 2;
                    if (porta) continue; // vão da porta: ninguém empareda a entrada
                    boolean janela = (y == 1 || y == 2) && !canto
                            && ((z == 0 || z == d - 1) ? x % 3 == 1 : z % 3 == 1);
                    p.add(fase, ox + x, base + y, oz + z,
                            canto ? "STONE_BRICKS" : janela ? "GLASS" : paredes[andar]);
                }
                // pilar central + luz no teto de cada andar
                p.add(fase, ox + w / 2, base + y, oz + d / 2, "OAK_LOG");
            }
            p.add(fase, ox + w / 2, base + peDireito - 1, oz + d / 2 - 2, "GLOWSTONE");
            p.add(fase, ox + w / 2, base + peDireito - 1, oz + d / 2 + 2, "GLOWSTONE");
        }
        int topo = 1 + andares * peDireito;
        for (int x = -1; x <= w; x++) for (int z = -1; z <= d; z++) {
            boolean beiral = x == -1 || z == -1 || x == w || z == d;
            p.add("telhado", ox + x, topo, oz + z, beiral ? "DARK_OAK_SLAB" : "QUARTZ_BLOCK");
        }
        for (int x = 0; x < w; x++) for (int z = 0; z < d; z++)
            if (x == 0 || z == 0 || x == w - 1 || z == d - 1)
                p.add("telhado", ox + x, topo + 1, oz + z, "DARK_OAK_FENCE");
        // caminho e jardim na frente
        for (int z = d + 1; z <= d + 5; z++) {
            p.add("jardim", ox + w / 2, 0, oz + z, "GRAVEL");
            p.add("jardim", ox + w / 2 - 2, 0, oz + z, "GRASS_BLOCK");
            p.add("jardim", ox + w / 2 + 2, 0, oz + z, "GRASS_BLOCK");
            if (z % 2 == 0) {
                p.add("jardim", ox + w / 2 - 2, 1, oz + z, "POPPY");
                p.add("jardim", ox + w / 2 + 2, 1, oz + z, "DANDELION");
            }
        }
        arvore(p, ox - 3, oz + d + 3);
        arvore(p, ox + w + 2, oz + d + 3);
    }


    // ---------- monumento: biblioteca monumental, livros e obelisco ----------
    private static void monumento(Planta p) {
        // escadaria em degraus
        for (int degrau = 0; degrau < 3; degrau++) {
            int r = 9 - degrau;
            for (int x = -r; x <= r; x++) for (int z = -r; z <= r; z++)
                if (Math.max(Math.abs(x), Math.abs(z)) == r || degrau == 2)
                    p.add("escadaria", x + 9, degrau, z + 9,
                            degrau == 2 ? "QUARTZ_BLOCK" : "STONE_BRICKS");
        }
        // colunas e paredes de estante: o monumento é feito de livros
        int base = 3, altura = 7;
        for (int y = 0; y < altura; y++) {
            for (int x = 2; x <= 16; x++) for (int z = 2; z <= 16; z++) {
                boolean parede = x == 2 || z == 2 || x == 16 || z == 16;
                if (!parede) continue;
                boolean coluna = (x == 2 || x == 16) && (z == 2 || z == 16)
                        || (x % 7 == 2 && (z == 2 || z == 16))
                        || (z % 7 == 2 && (x == 2 || x == 16));
                boolean porta = z == 16 && x >= 8 && x <= 10 && y < 4;
                if (porta) continue;
                boolean janela = y >= 4 && y <= 5 && !coluna;
                p.add("biblioteca", x, base + y, z,
                        coluna ? "QUARTZ_BLOCK" : janela ? "GLASS" : "BOOKSHELF");
            }
        }
        // mesas de leitura, púlpitos e luz lá dentro
        for (int x = 5; x <= 13; x += 4) for (int z = 5; z <= 13; z += 4) {
            p.add("biblioteca", x, base, z, "LECTERN");
            p.add("biblioteca", x + 1, base, z, "BOOKSHELF");
        }
        p.add("biblioteca", 9, base, 9, "ENCHANTING_TABLE");
        for (int[] luz : new int[][]{{4,4},{14,4},{4,14},{14,14}})
            p.add("biblioteca", luz[0], base + altura - 1, luz[1], "GLOWSTONE");
        // cúpula em camadas que fecham
        for (int i = 0; i < 5; i++) {
            int r = 8 - i;
            for (int x = 9 - r; x <= 9 + r; x++) for (int z = 9 - r; z <= 9 + r; z++)
                if (Math.max(Math.abs(x - 9), Math.abs(z - 9)) == r || i == 4)
                    p.add("cúpula", x, base + altura + i, z,
                            i % 2 == 0 ? "QUARTZ_BLOCK" : "GOLD_BLOCK");
        }
        // obelisco no topo, apontando pro céu
        for (int y = 0; y < 6; y++)
            p.add("obelisco", 9, base + altura + 5 + y, 9,
                    y == 5 ? "GLOWSTONE" : "QUARTZ_BLOCK");
        arvore(p, -3, 20);
        arvore(p, 21, 20);
    }

    private static void arvore(Planta p, int ox, int oz) {
        for (int y = 0; y < 4; y++) p.add("natureza", ox, y, oz, "OAK_LOG");
        for (int x = -2; x <= 2; x++) for (int z = -2; z <= 2; z++)
            for (int y = 4; y <= 5; y++)
                if (Math.abs(x) + Math.abs(z) < 4)
                    p.add("natureza", ox + x, y, oz + z, "OAK_LEAVES");
        p.add("natureza", ox, 6, oz, "OAK_LEAVES");
    }

    // ---------- mundo: praça, prédio, casa, torre, lago, árvores ----------
    private static void mundo(Planta p) {
        // terreno e praça
        for (int x = -2; x < 34; x++) for (int z = -2; z < 26; z++)
            p.add("terreno", x, -1, z, "GRASS_BLOCK");
        for (int x = 12; x < 22; x++) for (int z = 14; z < 24; z++)
            p.add("praça", x, 0, z, (x + z) % 2 == 0 ? "STONE_BRICKS" : "COBBLESTONE");
        // fonte no meio da praça
        for (int x = 15; x < 19; x++) for (int z = 17; z < 21; z++) {
            boolean borda = x == 15 || x == 18 || z == 17 || z == 20;
            p.add("praça", x, 1, z, borda ? "STONE_BRICKS" : "WATER");
        }
        p.add("praça", 16, 2, 18, "STONE_BRICKS");
        p.add("praça", 16, 3, 18, "WATER");
        // prédio da escola, casa e torre: elas construindo o mundo
        predio(p, 0, 0);
        casa(p, 24, 2);
        torre(p, 26, 16);
        // lago
        for (int x = 2; x < 9; x++) for (int z = 18; z < 24; z++) {
            boolean borda = x == 2 || x == 8 || z == 18 || z == 23;
            p.add("lago", x, 0, z, borda ? "SAND" : "WATER");
        }
        // postes de luz da praça
        int[][] postes = {{12, 14}, {21, 14}, {12, 23}, {21, 23}};
        for (int[] poste : postes) {
            for (int y = 1; y <= 3; y++) p.add("acabamento", poste[0], y, poste[1], "OAK_FENCE");
            p.add("acabamento", poste[0], 4, poste[1], "GLOWSTONE");
        }
        arvore(p, 10, 20);
        arvore(p, 23, 12);
        arvore(p, 4, 14);
    }

    private static void casa(Planta p, int ox, int oz) {
        int w = 7, d = 6;
        for (int x = 0; x < w; x++) for (int z = 0; z < d; z++)
            p.add("casa", ox + x, 0, oz + z, "COBBLESTONE");
        for (int y = 1; y <= 3; y++)
            for (int x = 0; x < w; x++) for (int z = 0; z < d; z++) {
                boolean parede = x == 0 || z == 0 || x == w - 1 || z == d - 1;
                if (!parede) continue;
                boolean porta = z == d - 1 && x == w / 2 && y < 3;
                if (porta) continue;
                boolean janela = y == 2 && (x == 1 || x == w - 2) && (z == 0 || z == d - 1);
                p.add("casa", ox + x, y, oz + z, janela ? "GLASS" : "OAK_PLANKS");
            }
        for (int i = 0; i <= 3; i++)
            for (int x = -1 + i; x <= w - i; x++) for (int z = -1; z <= d; z++)
                p.add("casa", ox + x, 4 + i, oz + z, "DARK_OAK_PLANKS");
        p.add("casa", ox + w / 2, 3, oz + d / 2, "GLOWSTONE");
    }

    private static void torre(Planta p, int ox, int oz) {
        int r = 3, altura = 14;
        for (int y = 0; y <= altura; y++)
            for (int x = -r; x <= r; x++) for (int z = -r; z <= r; z++) {
                int dist2 = x * x + z * z;
                boolean anel = dist2 <= r * r && dist2 > (r - 1) * (r - 1);
                if (y == 0 && dist2 <= r * r)
                    p.add("torre", ox + x, y, oz + z, "STONE_BRICKS");
                else if (anel) {
                    boolean porta = y >= 1 && y <= 2 && x == 0 && z == r;
                    boolean janela = y % 4 == 2 && x == 0 && (z == r || z == -r);
                    if (!porta)
                        p.add("torre", ox + x, y, oz + z, janela ? "GLASS" : "STONE_BRICKS");
                }
            }
        for (int x = -r - 1; x <= r + 1; x++) for (int z = -r - 1; z <= r + 1; z++)
            if (x * x + z * z <= (r + 1) * (r + 1))
                p.add("torre", ox + x, altura + 1, oz + z, "DARK_OAK_SLAB");
        p.add("torre", ox, altura + 2, oz, "GLOWSTONE");
    }

    /** Coleta blocos, deduplica posição (último vence) e numera camadas. */
    private static final class Planta {
        private final Map<String, Bloco> blocos = new LinkedHashMap<>();
        private final Map<String, Integer> camadas = new LinkedHashMap<>();

        void add(String fase, int x, int y, int z, String material) {
            String chaveCamada = fase + "@" + y;
            int camada = camadas.computeIfAbsent(chaveCamada, k -> camadas.size());
            blocos.put(x + "," + y + "," + z, new Bloco(camada, fase, x, y, z, material));
        }

        List<Bloco> pronta() {
            List<Bloco> lista = new ArrayList<>(blocos.values());
            lista.sort(Comparator.comparingInt(Bloco::camada)
                    .thenComparingInt(Bloco::y)
                    .thenComparingInt(Bloco::x)
                    .thenComparingInt(Bloco::z));
            if (lista.size() > MAX_BLOCOS)
                throw new IllegalStateException("planta grande demais: " + lista.size());
            return List.copyOf(lista);
        }
    }
}
