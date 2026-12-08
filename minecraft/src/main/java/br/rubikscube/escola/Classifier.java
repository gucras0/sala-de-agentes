package br.rubikscube.escola;

import java.util.regex.Pattern;

/** Dificuldade medida no servidor, sem gastar IA. Mesmo espírito da Sala web. */
public final class Classifier {
    private static final Pattern HARD = Pattern.compile(
        "arquitet|refator|seguran|concorr|deadlock|otimiz|performance|escalab|migra|debug|vulnerab|criptograf|algoritmo|complex|architecture|refactor|security|scalab",
        Pattern.CASE_INSENSITIVE);
    private static final Pattern SIMPLE = Pattern.compile(
        "explique|resuma|traduza|o que (é|faz)|liste|nomeie|explain|summari[sz]e|translate|what (is|does)",
        Pattern.CASE_INSENSITIVE);

    private Classifier() {}

    public enum Difficulty { SIMPLES, MEDIA, DIFICIL }

    public static Difficulty classify(String task) {
        String text = task == null ? "" : task;
        int score = 0;
        if (text.length() > 1500) score += 2;
        else if (text.length() > 600) score += 1;
        if (HARD.matcher(text).find()) score += 2;
        if (SIMPLE.matcher(text).find() && text.length() < 800) score -= 2;
        return score <= 0 ? Difficulty.SIMPLES : score <= 2 ? Difficulty.MEDIA : Difficulty.DIFICIL;
    }

    /** Índice da primeira sala pra dificuldade (0=barata ... última=forte). */
    public static int startRoom(Difficulty d, int rooms) {
        if (rooms <= 1) return 0;
        return switch (d) {
            case SIMPLES -> 0;
            case MEDIA -> Math.min(1, rooms - 1);
            case DIFICIL -> rooms - 1;
        };
    }
}
