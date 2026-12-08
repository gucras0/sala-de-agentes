package br.rubikscube.escola;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class EscolaTest {
    @Test void classificaSimplesEDificil() {
        assertEquals(Classifier.Difficulty.SIMPLES, Classifier.classify("Explique o que é um cubo mágico"));
        assertEquals(Classifier.Difficulty.DIFICIL,
            Classifier.classify("Refatore a arquitetura distribuída, resolva o deadlock e otimize a performance ".repeat(20)));
    }
    @Test void salaInicialPorDificuldade() {
        assertEquals(0, Classifier.startRoom(Classifier.Difficulty.SIMPLES, 4));
        assertEquals(3, Classifier.startRoom(Classifier.Difficulty.DIFICIL, 4));
        assertEquals(0, Classifier.startRoom(Classifier.Difficulty.DIFICIL, 1));
    }
    @Test void provedoresChinaTaiwanEGrok() throws Exception {
        String cfg = new String(getClass().getResourceAsStream("/config.yml").readAllBytes(),
            java.nio.charset.StandardCharsets.UTF_8);
        for (String id : new String[]{"grok", "deepseek", "qwen", "kimi", "glm", "breeze", "sinica"})
            assertTrue(cfg.contains("provedor: " + id), "sala do provedor " + id);
        assertTrue(cfg.contains("https://api.x.ai/v1/chat/completions"));
        assertTrue(cfg.contains("https://api.deepseek.com/chat/completions"));
        assertTrue(cfg.contains("dashscope.aliyuncs.com/compatible-mode/v1"));
        assertTrue(cfg.contains("https://api.moonshot.ai/v1/chat/completions"));
        assertTrue(cfg.contains("open.bigmodel.cn/api/paas/v4"));
        assertTrue(cfg.contains("Breeze-7B-Instruct"));
        assertTrue(cfg.contains("taide"));
    }
    @Test void notaDaProva() {
        assertEquals(8.5, EscolaPlugin.parseGrade("Muito bem!\nNOTA: 8,5"));
        assertEquals(10, EscolaPlugin.parseGrade("NOTA: 12"));
        assertEquals(0, EscolaPlugin.parseGrade("sem nota"));
    }
}
