import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class CapstoneTests {
    static final String SECRET = "test-secret";
    static AtomicLong now;
    static ApiHandler api;

    static void fresh() {
        now = new AtomicLong(1_700_000_000L);
        api = new ApiHandler(SECRET, now::get);
    }

    static Response send(String method, String path, String token, String body) {
        Map<String, String> headers = token == null ? Map.of() : Map.of("Authorization", "Bearer " + token);
        return api.handle(new Request(method, path, headers, body));
    }

    static String creds(String user, String pass) {
        return "{\"username\":" + JsonUtil.quote(user) + ",\"password\":" + JsonUtil.quote(pass) + "}";
    }

    static String loginAs(String user) {
        send("POST", "/register", null, creds(user, "long-password-1"));
        Response r = send("POST", "/login", null, creds(user, "long-password-1"));
        String token = JsonUtil.readString(r.body(), "token");
        Check.ok(r.status() == 200 && token != null, "Logging in must work before this check can run. Fix the happy-path group first.");
        return token;
    }

    static String b64(String s) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(s.getBytes(StandardCharsets.UTF_8));
    }

    static String signWith(String secret, String header, String payload) throws Exception {
        String input = b64(header) + "." + b64(payload);
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return input + "." + Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(input.getBytes(StandardCharsets.UTF_8)));
    }

    static int count(String text, String part) {
        int n = 0;
        for (int i = text.indexOf(part); i >= 0; i = text.indexOf(part, i + 1)) {
            n++;
        }
        return n;
    }

    public static void main(String[] args) throws Exception {
        // ----- Happy path -----
        Check.test("happy-register", () -> {
            fresh();
            Response r = send("POST", "/register", null, creds("amara", "long-password-1"));
            Check.eq(201, r.status(), "status of POST /register");
            Check.eq("amara", JsonUtil.readString(r.body(), "username"), "\"username\" in the register response");
        });
        Check.test("happy-login", () -> {
            fresh();
            send("POST", "/register", null, creds("amara", "long-password-1"));
            Response r = send("POST", "/login", null, creds("amara", "long-password-1"));
            Check.eq(200, r.status(), "status of POST /login");
            String token = JsonUtil.readString(r.body(), "token");
            Check.ok(token != null && token.split("\\.", -1).length == 3, "The login response needs a \"token\" with three dot-separated parts.");
        });
        Check.test("happy-create", () -> {
            fresh();
            String token = loginAs("amara");
            Response r = send("POST", "/tasks", token, "{\"title\":\"Water the plants\"}");
            Check.eq(201, r.status(), "status of POST /tasks");
            Check.eq("Water the plants", JsonUtil.readString(r.body(), "title"), "\"title\" in the new task");
            Check.eq(1L, JsonUtil.readLong(r.body(), "id"), "\"id\" of the first task");
        });
        Check.test("happy-list", () -> {
            fresh();
            String token = loginAs("amara");
            send("POST", "/tasks", token, "{\"title\":\"First\"}");
            send("POST", "/tasks", token, "{\"title\":\"Second\"}");
            Response r = send("GET", "/tasks", token, "");
            Check.eq(200, r.status(), "status of GET /tasks");
            Check.ok(r.body().strip().startsWith("[") && r.body().strip().endsWith("]"), "GET /tasks should return a JSON array.");
            Check.eq(2, count(r.body(), "\"id\""), "number of tasks in GET /tasks");
            Check.ok(r.body().indexOf("First") < r.body().indexOf("Second"), "Tasks should be listed in the order they were created.");
        });
        Check.test("happy-delete", () -> {
            fresh();
            String token = loginAs("amara");
            send("POST", "/tasks", token, "{\"title\":\"Temporary\"}");
            Response r = send("DELETE", "/tasks/1", token, "");
            Check.eq(204, r.status(), "status of DELETE /tasks/1");
            Check.eq(0, count(send("GET", "/tasks", token, "").body(), "\"id\""), "number of tasks after deleting");
        });

        // ----- Bad input -----
        Check.test("bad-register-missing", () -> {
            fresh();
            Check.eq(400, send("POST", "/register", null, "{\"password\":\"long-password-1\"}").status(), "register without a username");
            Check.eq(400, send("POST", "/register", null, "{\"username\":\"kai\"}").status(), "register without a password");
            Check.eq(400, send("POST", "/register", null, "").status(), "register with an empty body");
        });
        Check.test("bad-register-short", () -> {
            fresh();
            Check.eq(400, send("POST", "/register", null, creds("kai", "short")).status(), "register with a 5-character password");
        });
        Check.test("bad-register-taken", () -> {
            fresh();
            send("POST", "/register", null, creds("kai", "long-password-1"));
            Check.eq(409, send("POST", "/register", null, creds("kai", "another-password")).status(), "registering a username twice");
        });
        Check.test("bad-login", () -> {
            fresh();
            send("POST", "/register", null, creds("kai", "long-password-1"));
            Check.eq(401, send("POST", "/login", null, creds("kai", "wrong-password")).status(), "login with the wrong password");
            Check.eq(401, send("POST", "/login", null, creds("nobody", "long-password-1")).status(), "login as an unknown user");
            Check.eq(400, send("POST", "/login", null, "{}").status(), "login with no fields");
        });
        Check.test("bad-task-input", () -> {
            fresh();
            String token = loginAs("kai");
            Check.eq(400, send("POST", "/tasks", token, "{\"title\":\"   \"}").status(), "creating a task with a blank title");
            Check.eq(400, send("POST", "/tasks", token, "{}").status(), "creating a task with no title");
            Check.eq(400, send("DELETE", "/tasks/abc", token, "").status(), "DELETE /tasks/abc");
        });

        // ----- Security -----
        Check.test("sec-no-token", () -> {
            fresh();
            loginAs("rosa");
            Check.eq(401, send("GET", "/tasks", null, "").status(), "GET /tasks without a token");
            Check.eq(401, send("POST", "/tasks", null, "{\"title\":\"x\"}").status(), "POST /tasks without a token");
            Check.eq(401, send("DELETE", "/tasks/1", null, "").status(), "DELETE /tasks/1 without a token");
        });
        Check.test("sec-tampered", () -> {
            fresh();
            String token = loginAs("rosa");
            loginAs("victim");
            String[] parts = token.split("\\.");
            String forged = parts[0] + "." + b64("{\"sub\":\"victim\",\"exp\":" + (now.get() + 3600) + "}") + "." + parts[2];
            Check.eq(401, send("GET", "/tasks", forged, "").status(), "GET /tasks with a token whose payload was changed");
        });
        Check.test("sec-expired", () -> {
            fresh();
            String token = loginAs("rosa");
            now.addAndGet(ApiHandler.TOKEN_LIFETIME_SECONDS + 1);
            Check.eq(401, send("GET", "/tasks", token, "").status(), "GET /tasks one second after the token expired");
        });
        Check.test("sec-foreign-secret", () -> {
            fresh();
            loginAs("rosa");
            String forged = signWith("guessed-secret", "{\"alg\":\"HS256\",\"typ\":\"JWT\"}", "{\"sub\":\"rosa\",\"exp\":" + (now.get() + 3600) + "}");
            Check.eq(401, send("GET", "/tasks", forged, "").status(), "GET /tasks with a token signed by a different secret");
        });
        Check.test("sec-alg-none", () -> {
            fresh();
            loginAs("rosa");
            String unsigned = b64("{\"alg\":\"none\",\"typ\":\"JWT\"}") + "." + b64("{\"sub\":\"rosa\",\"exp\":" + (now.get() + 3600) + "}") + ".";
            Check.eq(401, send("GET", "/tasks", unsigned, "").status(), "GET /tasks with an unsigned token (alg none)");
        });
        Check.test("sec-password-storage", () -> {
            fresh();
            send("POST", "/register", null, creds("rosa", "same-password-9"));
            send("POST", "/register", null, creds("tomas", "same-password-9"));
            String a = api.storedCredential("rosa");
            String b = api.storedCredential("tomas");
            Check.ok(a != null && b != null, "storedCredential() should return what you stored for each user.");
            Check.ok(!a.contains("same-password-9"), "The password is stored in plain text. Store a salted hash instead.");
            Check.ok(!a.equals(b), "Two users with the same password have identical stored values. Use a random salt per user.");
        });

        // ----- Edge cases -----
        Check.test("edge-routes", () -> {
            fresh();
            Check.eq(404, send("GET", "/nowhere", null, "").status(), "GET /nowhere");
            Check.eq(405, send("PUT", "/tasks", null, "").status(), "PUT /tasks");
            Check.eq(405, send("GET", "/login", null, "").status(), "GET /login");
        });
        Check.test("edge-other-owner", () -> {
            fresh();
            String owner = loginAs("ines");
            String intruder = loginAs("omar");
            send("POST", "/tasks", owner, "{\"title\":\"Private plan\"}");
            Check.eq(0, count(send("GET", "/tasks", intruder, "").body(), "\"id\""), "tasks another user can see");
            Check.eq(404, send("DELETE", "/tasks/1", intruder, "").status(), "deleting someone else's task");
            Check.eq(1, count(send("GET", "/tasks", owner, "").body(), "\"id\""), "the owner's tasks after the refused delete");
        });
        Check.test("edge-json-escaping", () -> {
            fresh();
            String token = loginAs("ines");
            String title = "Say \"hello\" \\ then leave";
            Response r = send("POST", "/tasks", token, "{\"title\":" + JsonUtil.quote(title) + "}");
            Check.eq(title, JsonUtil.readString(r.body(), "title"), "a title with quotes and a backslash, read back from the response");
        });
        Check.test("edge-title-length", () -> {
            fresh();
            String token = loginAs("ines");
            Check.eq(201, send("POST", "/tasks", token, "{\"title\":\"" + "a".repeat(100) + "\"}").status(), "a 100-character title");
            Check.eq(400, send("POST", "/tasks", token, "{\"title\":\"" + "a".repeat(101) + "\"}").status(), "a 101-character title");
            Response trimmed = send("POST", "/tasks", token, "{\"title\":\"  Pack bags  \"}");
            Check.eq("Pack bags", JsonUtil.readString(trimmed.body(), "title"), "the title after trimming spaces");
        });
        Check.test("edge-empty-and-ids", () -> {
            fresh();
            String token = loginAs("ines");
            Check.eq("[]", send("GET", "/tasks", token, "").body().replace(" ", ""), "GET /tasks with no tasks");
            send("POST", "/tasks", token, "{\"title\":\"One\"}");
            send("DELETE", "/tasks/1", token, "");
            Response r = send("POST", "/tasks", token, "{\"title\":\"Two\"}");
            Check.eq(2L, JsonUtil.readLong(r.body(), "id"), "id of a task created after task 1 was deleted (ids are never reused)");
        });
        Check.finish(args);
    }
}
