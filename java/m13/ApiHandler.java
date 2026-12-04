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

/**
 * TaskBoard backend. The front end sends every request to handle().
 * The capstone briefing lists each endpoint, its status codes and its JSON.
 */
public class ApiHandler {

    public static final long TOKEN_LIFETIME_SECONDS = 3600;
    public static final int MAX_TITLE_LENGTH = 100;

    private final String secret;
    private final LongSupplier clock; // clock.getAsLong() returns the current time in seconds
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
            // TODO: route GET /tasks, POST /tasks and DELETE /tasks/{id}.
            // Each one needs a logged-in user: see withUser() below.
            return error(404, "not found");
        } catch (RuntimeException e) {
            return error(500, "server error");
        }
    }

    /** For the security tests: returns exactly what is stored for a user's password. Keep this method. */
    public String storedCredential(String username) {
        StoredUser user = users.get(username);
        return user == null ? null : user.salt() + ":" + user.hash();
    }

    // ----- Endpoints -----

    // POST /register  body {"username":"...","password":"..."}
    // 201 {"username":"..."} | 400 missing username or password under 8 characters | 409 username taken
    // Store a random 16-byte salt and a PBKDF2 hash, never the password itself.
    private Response register(Request request) {
        // TODO
        return error(501, "not implemented");
    }

    // POST /login  body {"username":"...","password":"..."}
    // 200 {"token":"<JWT>"} | 400 missing fields | 401 unknown user or wrong password
    // The token payload is {"sub":"<username>","exp":<now + TOKEN_LIFETIME_SECONDS>}.
    private Response login(Request request) {
        // TODO
        return error(501, "not implemented");
    }

    // GET /tasks  -> 200 [{"id":1,"title":"...","done":false}, ...]  only this user's tasks
    private Response listTasks(String user) {
        // TODO
        return error(501, "not implemented");
    }

    // POST /tasks  body {"title":"..."}
    // 201 the new task as JSON | 400 blank title or longer than MAX_TITLE_LENGTH after trimming
    private Response createTask(String user, Request request) {
        // TODO: build the task with new Task.Builder().owner(user).title(title) and tasks.save(...)
        return error(501, "not implemented");
    }

    // DELETE /tasks/{id}
    // 204 with an empty body | 400 id is not a number | 404 no such task, or it belongs to someone else
    private Response deleteTask(String user, String idText) {
        // TODO
        return error(501, "not implemented");
    }

    // ----- Authentication -----

    private interface UserAction {
        Response run(String username);
    }

    /** Runs action for the logged-in user, or returns 401 if the request has no valid token. */
    private Response withUser(Request request, UserAction action) {
        String user = authenticatedUser(request);
        if (user == null) {
            return error(401, "a valid token is required");
        }
        return action.run(user);
    }

    // Reads "Authorization: Bearer <token>" and returns the username in "sub",
    // or null if the header is missing, the signature is wrong, the token has expired,
    // or the user does not exist.
    private String authenticatedUser(Request request) {
        // TODO: reuse what you built in Module 12
        return null;
    }

    // Returns header.payload.signature for the payload, signed with this.secret (HS256).
    private String signToken(String payloadJson) {
        // TODO
        return "";
    }

    // Returns HMAC-SHA256 of data keyed with this.secret.
    private byte[] hmac(String data) {
        // TODO
        return new byte[0];
    }

    private static String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    // PBKDF2WithHmacSHA256, 1000 iterations, 256-bit key, Base64-encoded.
    private static String hashPassword(String password, byte[] salt) {
        // TODO: reuse PasswordHasher.hash from Module 12
        return "";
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
            // TODO: throw IllegalStateException if owner or title is missing
            return new Task(this);
        }
    }
}

/** Where tasks are kept. */
interface TaskRepository {
    /** Assigns the next id (1, 2, 3 ...), builds the task, stores it, and returns it. */
    Task save(Task.Builder builder);

    /** Returns this owner's tasks in the order they were created. */
    List<Task> findByOwner(String owner);

    Optional<Task> findById(long id);

    boolean delete(long id);
}

class InMemoryTaskRepository implements TaskRepository {
    private final Map<Long, Task> tasks = new LinkedHashMap<>();
    private long nextId = 1;

    public Task save(Task.Builder builder) {
        // TODO
        return builder.build();
    }

    public List<Task> findByOwner(String owner) {
        // TODO
        return new ArrayList<>();
    }

    public Optional<Task> findById(long id) {
        // TODO
        return Optional.empty();
    }

    public boolean delete(long id) {
        // TODO
        return false;
    }
}

class RepositoryFactory {
    // Returns an InMemoryTaskRepository for "memory"; throws IllegalArgumentException otherwise.
    static TaskRepository create(String kind) {
        // TODO
        return new InMemoryTaskRepository();
    }
}
