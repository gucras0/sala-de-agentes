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
    @Test void plantaPredioColetiva() {
        var planta = Obra.planta("predio");
        assertFalse(planta.isEmpty());
        assertTrue(planta.size() <= Obra.MAX_BLOCOS);
        // camadas em ordem crescente: a obra sobe, não teleporta
        for (int i = 1; i < planta.size(); i++)
            assertTrue(planta.get(i).camada() >= planta.get(i - 1).camada());
        // fases da obra existem
        var fases = planta.stream().map(Obra.Bloco::fase).distinct().toList();
        assertTrue(fases.contains("fundação"));
        assertTrue(fases.contains("telhado"));
        // porta aberta no térreo (frente, centro): nenhum bloco no vão
        assertTrue(planta.stream().noneMatch(b -> b.x() == 6 && b.z() == 10 && b.y() >= 1 && b.y() <= 2));
        // janela de vidro e luz existem
        assertTrue(planta.stream().anyMatch(b -> b.material().equals("GLASS")));
        assertTrue(planta.stream().anyMatch(b -> b.material().equals("GLOWSTONE")));
        // rodízio: camadas vizinhas são de agentes diferentes (11 salas)
        assertNotEquals(Obra.agenteDaCamada(0, 11), Obra.agenteDaCamada(1, 11));
        assertEquals(0, Obra.agenteDaCamada(11, 11));
    }
    @Test void plantaMundoMaiorQuePredio() {
        var mundo = Obra.planta("mundo");
        assertTrue(mundo.size() > Obra.planta("predio").size());
        assertTrue(mundo.size() <= Obra.MAX_BLOCOS);
        var fases = mundo.stream().map(Obra.Bloco::fase).distinct().toList();
        for (String f : new String[]{"terreno", "praça", "casa", "torre", "lago"})
            assertTrue(fases.contains(f), f);
        assertTrue(Obra.tipoValido("predio") && Obra.tipoValido("mundo"));
        assertFalse(Obra.tipoValido("castelo"));
        var monumento = Obra.planta("monumento");
        assertTrue(monumento.size() <= Obra.MAX_BLOCOS);
        assertTrue(monumento.stream().anyMatch(b -> b.material().equals("BOOKSHELF")));
        assertTrue(monumento.stream().map(Obra.Bloco::fase).distinct().toList()
                .containsAll(java.util.List.of("escadaria", "biblioteca", "cúpula", "obelisco")));
    }
    @Test void sessaoJsonEYoutube() {
        var s = new EscolaPlugin.Sessao("mundo");
        s.eventos.add(new EscolaPlugin.EventoSessao(10, 0, "praça", "Aluna", 1, 2, 3, "STONE_BRICKS", "minha camada", "trecho do livro"));
        String json = EscolaPlugin.sessaoJson(s);
        assertTrue(json.contains("\"tipo\":\"mundo\""));
        assertTrue(json.contains("\"agente\":\"Aluna\""));
        assertTrue(json.contains("\"material\":\"STONE_BRICKS\""));
        String yt = EscolaPlugin.youtubeTexto(s);
        assertTrue(yt.contains("TÍTULO"));
        assertTrue(yt.contains("construindo o mundo"));
        assertTrue(yt.contains("github.com/gucras0/sala-de-agentes"));
    }
    @Test void notaDaProva() {
        assertEquals(8.5, EscolaPlugin.parseGrade("Muito bem!\nNOTA: 8,5"));
        assertEquals(10, EscolaPlugin.parseGrade("NOTA: 12"));
        assertEquals(0, EscolaPlugin.parseGrade("sem nota"));
    }

    @Test void livroObrigatorioNaObra() {
        assertFalse(Livro.temLivro(""));
        assertFalse(Livro.temLivro(null));
        String info = "Prever, explicar, conferir sempre; erro vira lição sem vergonha";
        assertTrue(Livro.temLivro(info));
        assertEquals(2, Livro.trechos(info).size());
        assertNotEquals(Livro.trechoDaCamada(info, 0), Livro.trechoDaCamada(info, 1));
        assertEquals(Livro.trechoDaCamada(info, 0), Livro.trechoDaCamada(info, 2));
        assertTrue(Livro.fala("fundação", info, 0).contains("📚"));
    }
}
