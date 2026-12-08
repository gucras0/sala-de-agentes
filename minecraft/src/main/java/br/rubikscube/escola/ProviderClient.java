package br.rubikscube.escola;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/** Chama a API do provedor com a chave do SERVIDOR (config.yml). Nunca do chat. */
public final class ProviderClient {
    private static final HttpClient HTTP = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20)).build();

    private ProviderClient() {}

    public record Provider(String tipo, String endpoint, String chave) {
        public boolean hasKey() { return chave != null && !chave.isBlank(); }
    }

    public static String ask(Provider p, String model, String prompt) throws Exception {
        return switch (p.tipo()) {
            case "anthropic" -> anthropic(p, model, prompt);
            case "gemini" -> gemini(p, model, prompt);
            default -> openAiCompatible(p, model, prompt);
        };
    }

    private static String post(String url, JsonObject body, String... headers) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(url))
                .timeout(Duration.ofSeconds(120))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body.toString()));
        for (int i = 0; i + 1 < headers.length; i += 2) b.header(headers[i], headers[i + 1]);
        HttpResponse<String> r = HTTP.send(b.build(), HttpResponse.BodyHandlers.ofString());
        if (r.statusCode() < 200 || r.statusCode() >= 300)
            throw new IllegalStateException("HTTP " + r.statusCode() + ": " + trim(r.body(), 200));
        return r.body();
    }

    private static String openAiCompatible(Provider p, String model, String prompt) throws Exception {
        JsonObject body = new JsonObject();
        body.addProperty("model", model);
        JsonArray msgs = new JsonArray();
        JsonObject m = new JsonObject();
        m.addProperty("role", "user");
        m.addProperty("content", prompt);
        msgs.add(m);
        body.add("messages", msgs);
        String json = post(p.endpoint(), body, "Authorization", "Bearer " + p.chave());
        JsonObject root = JsonParser.parseString(json).getAsJsonObject();
        return root.getAsJsonArray("choices").get(0).getAsJsonObject()
                .getAsJsonObject("message").get("content").getAsString();
    }

    private static String anthropic(Provider p, String model, String prompt) throws Exception {
        JsonObject body = new JsonObject();
        body.addProperty("model", model);
        body.addProperty("max_tokens", 2048);
        JsonArray msgs = new JsonArray();
        JsonObject m = new JsonObject();
        m.addProperty("role", "user");
        m.addProperty("content", prompt);
        msgs.add(m);
        body.add("messages", msgs);
        String json = post(p.endpoint(), body,
                "x-api-key", p.chave(), "anthropic-version", "2023-06-01");
        JsonObject root = JsonParser.parseString(json).getAsJsonObject();
        StringBuilder out = new StringBuilder();
        for (var part : root.getAsJsonArray("content"))
            if (part.getAsJsonObject().has("text"))
                out.append(part.getAsJsonObject().get("text").getAsString());
        return out.toString();
    }

    private static String gemini(Provider p, String model, String prompt) throws Exception {
        JsonObject body = new JsonObject();
        JsonArray contents = new JsonArray();
        JsonObject c = new JsonObject();
        JsonArray parts = new JsonArray();
        JsonObject part = new JsonObject();
        part.addProperty("text", prompt);
        parts.add(part);
        c.add("parts", parts);
        contents.add(c);
        body.add("contents", contents);
        String url = p.endpoint() + "/" + model + ":generateContent";
        String json = post(url, body, "x-goog-api-key", p.chave());
        JsonObject root = JsonParser.parseString(json).getAsJsonObject();
        return root.getAsJsonArray("candidates").get(0).getAsJsonObject()
                .getAsJsonObject("content").getAsJsonArray("parts").get(0)
                .getAsJsonObject().get("text").getAsString();
    }

    static String trim(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "…";
    }
}
