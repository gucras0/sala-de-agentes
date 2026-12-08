package br.rubikscube.escola;

import java.util.ArrayList;
import java.util.List;

/**
 * Informação do livro, obrigatória na obra: cada IA constrói a sua camada
 * citando um trecho do livro. Sem livro, não há obra.
 */
public final class Livro {
    private Livro() {}

    /** Trechos úteis do livro: linhas/frases com substância, na ordem. */
    public static List<String> trechos(String info) {
        List<String> out = new ArrayList<>();
        if (info == null) return out;
        for (String parte : info.split("[\\n;]+")) {
            String t = parte.trim().replaceAll("\\s+", " ");
            if (t.length() >= 12) out.add(t.length() > 140 ? t.substring(0, 140) + "…" : t);
        }
        if (out.isEmpty() && !info.isBlank()) out.add(info.trim());
        return out;
    }

    public static boolean temLivro(String info) { return !trechos(info).isEmpty(); }

    /** Trecho da camada: rodízio pelos trechos do livro. */
    public static String trechoDaCamada(String info, int camada) {
        List<String> t = trechos(info);
        if (t.isEmpty()) return "";
        return t.get(Math.floorMod(camada, t.size()));
    }

    /** Fala do agente na camada, sempre com a informação do livro. */
    public static String fala(String fase, String info, int camada) {
        return "Minha camada: " + fase + " · 📚 " + trechoDaCamada(info, camada);
    }
}
