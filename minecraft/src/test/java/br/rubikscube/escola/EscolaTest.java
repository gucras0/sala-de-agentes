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
    @Test void notaDaProva() {
        assertEquals(8.5, EscolaPlugin.parseGrade("Muito bem!\nNOTA: 8,5"));
        assertEquals(10, EscolaPlugin.parseGrade("NOTA: 12"));
        assertEquals(0, EscolaPlugin.parseGrade("sem nota"));
    }
}
