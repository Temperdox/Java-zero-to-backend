import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.LongSupplier;
import javax.crypto.Mac;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;

public class ApiHandler {

    public static final long TOKEN_LIFETIME_SECONDS = 3600;
    public static final int MAX_TITLE_LENGTH = 100;

    private final String secret;
    private final LongSupplier clock;
    private final Map<String, StoredUser> users = new HashMap<>();
    private final TaskRepository tasks;

    public ApiHandler(String secret, LongSupplier clock) {
        this.secret = secret;
        this.clock = clock;
        this.tasks = RepositoryFactory.create("memory");
    }

    public Response handle(Request request) {
        try {
            String method = request.method();
            String path = request.path();
            if (path.equals("/register")) {
                return method.equals("POST") ? register(request) : error(405, "method not allowed");
            }
            if (path.equals("/login")) {
                return method.equals("POST") ? login(request) : error(405, "method not allowed");
            }
            if (path.equals("/tasks")) {
                return switch (method) {
                    case "GET" -> withUser(request, this::listTasks);
                    case "POST" -> withUser(request, user -> createTask(user, request));
                    default -> error(405, "method not allowed");
                };
            }
            if (path.startsWith("/tasks/")) {
                if (!method.equals("DELETE")) {
                    return error(405, "method not allowed");
                }
                String idText = path.substring("/tasks/".length());
                return withUser(request, user -> deleteTask(user, idText));
            }
            return error(404, "not found");
        } catch (RuntimeException e) {
            return error(500, "server error");
        }
    }

    /** For the security tests: returns exactly what is stored for a user's password. */
    public String storedCredential(String username) {
        StoredUser user = users.get(username);
        return user == null ? null : user.salt() + ":" + user.hash();
    }

    // ----- Endpoints -----

    private Response register(Request request) {
        String username = JsonUtil.readString(request.body(), "username");
        String password = JsonUtil.readString(request.body(), "password");
        if (username == null || username.isBlank()) {
            return error(400, "username is required");
        }
        if (password == null || password.length() < 8) {
            return error(400, "password must be at least 8 characters");
        }
        username = username.strip();
        if (users.containsKey(username)) {
            return error(409, "username is taken");
        }
        byte[] salt = new byte[16];
        new SecureRandom().nextBytes(salt);
        users.put(username, new StoredUser(Base64.getEncoder().encodeToString(salt), hashPassword(password, salt)));
        return new Response(201, "{\"username\":" + JsonUtil.quote(username) + "}");
    }

    private Response login(Request request) {
        String username = JsonUtil.readString(request.body(), "username");
        String password = JsonUtil.readString(request.body(), "password");
        if (username == null || password == null) {
            return error(400, "username and password are required");
        }
        StoredUser user = users.get(username.strip());
        if (user == null) {
            return error(401, "invalid credentials");
        }
        String attempt = hashPassword(password, Base64.getDecoder().decode(user.salt()));
        if (!MessageDigest.isEqual(attempt.getBytes(StandardCharsets.UTF_8), user.hash().getBytes(StandardCharsets.UTF_8))) {
            return error(401, "invalid credentials");
        }
        long exp = clock.getAsLong() + TOKEN_LIFETIME_SECONDS;
        String payload = "{\"sub\":" + JsonUtil.quote(username.strip()) + ",\"exp\":" + exp + "}";
        return new Response(200, "{\"token\":" + JsonUtil.quote(signToken(payload)) + "}");
    }

    private Response listTasks(String user) {
        List<String> items = new ArrayList<>();
        for (Task task : tasks.findByOwner(user)) {
            items.add(task.toJson());
        }
        return new Response(200, "[" + String.join(",", items) + "]");
    }

    private Response createTask(String user, Request request) {
        String title = JsonUtil.readString(request.body(), "title");
        if (title == null || title.isBlank()) {
            return error(400, "title is required");
        }
        title = title.strip();
        if (title.length() > MAX_TITLE_LENGTH) {
            return error(400, "title must be at most " + MAX_TITLE_LENGTH + " characters");
        }
        Task task = tasks.save(new Task.Builder().owner(user).title(title));
        return new Response(201, task.toJson());
    }

    private Response deleteTask(String user, String idText) {
        long id;
        try {
            id = Long.parseLong(idText);
        } catch (NumberFormatException e) {
            return error(400, "task id must be a number");
        }
        Optional<Task> task = tasks.findById(id);
        if (task.isEmpty() || !task.get().owner().equals(user)) {
            return error(404, "task not found");
        }
        tasks.delete(id);
        return new Response(204, "");
    }

    // ----- Authentication -----

    private interface UserAction {
        Response run(String username);
    }

    private Response withUser(Request request, UserAction action) {
        String user = authenticatedUser(request);
        if (user == null) {
            return error(401, "a valid token is required");
        }
        return action.run(user);
    }

    private String authenticatedUser(Request request) {
        String header = request.header("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            return null;
        }
        String token = header.substring("Bearer ".length()).strip();
        String[] parts = token.split("\\.", -1);
        if (parts.length != 3) {
            return null;
        }
        String expected = base64Url(hmac(parts[0] + "." + parts[1]));
        if (!MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), parts[2].getBytes(StandardCharsets.UTF_8))) {
            return null;
        }
        String payload;
        try {
            payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException e) {
            return null;
        }
        Long exp = JsonUtil.readLong(payload, "exp");
        String sub = JsonUtil.readString(payload, "sub");
        if (exp == null || exp <= clock.getAsLong() || sub == null || !users.containsKey(sub)) {
            return null;
        }
        return sub;
    }

    private String signToken(String payloadJson) {
        String header = base64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
        String payload = base64Url(payloadJson.getBytes(StandardCharsets.UTF_8));
        return header + "." + payload + "." + base64Url(hmac(header + "." + payload));
    }

    private byte[] hmac(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String hashPassword(String password, byte[] salt) {
        try {
            PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, 1000, 256);
            byte[] key = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
            return Base64.getEncoder().encodeToString(key);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static Response error(int status, String message) {
        return new Response(status, "{\"error\":" + JsonUtil.quote(message) + "}");
    }

    private record StoredUser(String salt, String hash) {
    }
}

/** A task. Instances are made with Task.Builder. */
class Task {
    private final long id;
    private final String owner;
    private final String title;
    private final boolean done;

    private Task(Builder builder) {
        this.id = builder.id;
        this.owner = builder.owner;
        this.title = builder.title;
        this.done = builder.done;
    }

    long id() {
        return id;
    }

    String owner() {
        return owner;
    }

    String title() {
        return title;
    }

    boolean done() {
        return done;
    }

    String toJson() {
        return "{\"id\":" + id + ",\"title\":" + JsonUtil.quote(title) + ",\"done\":" + done + "}";
    }

    static class Builder {
        private long id;
        private String owner;
        private String title;
        private boolean done;

        Builder id(long id) {
            this.id = id;
            return this;
        }

        Builder owner(String owner) {
            this.owner = owner;
            return this;
        }

        Builder title(String title) {
            this.title = title;
            return this;
        }

        Builder done(boolean done) {
            this.done = done;
            return this;
        }

        Task build() {
            if (owner == null || title == null) {
                throw new IllegalStateException("A task needs an owner and a title.");
            }
            return new Task(this);
        }
    }
}

/** Where tasks are kept. */
interface TaskRepository {
    /** Assigns the next id, builds the task, stores it, and returns it. */
    Task save(Task.Builder builder);

    List<Task> findByOwner(String owner);

    Optional<Task> findById(long id);

    boolean delete(long id);
}

class InMemoryTaskRepository implements TaskRepository {
    private final Map<Long, Task> tasks = new LinkedHashMap<>();
    private long nextId = 1;

    public Task save(Task.Builder builder) {
        Task task = builder.id(nextId++).build();
        tasks.put(task.id(), task);
        return task;
    }

    public List<Task> findByOwner(String owner) {
        List<Task> result = new ArrayList<>();
        for (Task task : tasks.values()) {
            if (task.owner().equals(owner)) {
                result.add(task);
            }
        }
        return result;
    }

    public Optional<Task> findById(long id) {
        return Optional.ofNullable(tasks.get(id));
    }

    public boolean delete(long id) {
        return tasks.remove(id) != null;
    }
}

class RepositoryFactory {
    static TaskRepository create(String kind) {
        return switch (kind) {
            case "memory" -> new InMemoryTaskRepository();
            default -> throw new IllegalArgumentException("Unknown repository kind: " + kind);
        };
    }
}
