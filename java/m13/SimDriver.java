import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Runs the TaskBoard preview. It replays every request from the session in order,
 * against one ApiHandler with a fixed clock, and writes one response per request.
 * Input lines: method path token body, each Base64-encoded and separated by spaces.
 * Output lines: status and body, Base64-encoded and separated by a space.
 */
public class SimDriver {
    public static void main(String[] args) throws Exception {
        long start = Long.parseLong(args[2]);
        ApiHandler api = new ApiHandler("taskboard-preview-secret", () -> start);
        List<String> out = new ArrayList<>();
        for (String line : Files.readAllLines(Path.of(args[0]), StandardCharsets.UTF_8)) {
            if (line.isBlank()) {
                continue;
            }
            String[] f = line.split(" ", -1);
            String token = decode(f[2]);
            Map<String, String> headers = new HashMap<>();
            if (!token.isEmpty()) {
                headers.put("Authorization", "Bearer " + token);
            }
            Response r;
            try {
                r = api.handle(new Request(decode(f[0]), decode(f[1]), headers, decode(f[3])));
                if (r == null) {
                    r = new Response(500, "{\"error\":\"handle() returned null\"}");
                }
            } catch (Throwable t) {
                r = new Response(500, "{\"error\":" + JsonUtil.quote(t.toString()) + "}");
            }
            out.add(r.status() + " " + encode(r.body() == null ? "" : r.body()));
        }
        Files.writeString(Path.of(args[1]), String.join("\n", out) + "\n", StandardCharsets.UTF_8);
    }

    static String decode(String s) {
        return new String(Base64.getDecoder().decode(s), StandardCharsets.UTF_8);
    }

    static String encode(String s) {
        return Base64.getEncoder().encodeToString(s.getBytes(StandardCharsets.UTF_8));
    }
}
