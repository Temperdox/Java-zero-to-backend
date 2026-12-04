import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * A very small test harness used by the course's hidden tests.
 * Each test records one line: PASS or FAIL, the test id, and a message.
 * The course page reads those lines and turns them into checks and hints.
 */
public final class Check {

    /** A block of test code that is allowed to throw anything. */
    public interface Body {
        void run() throws Throwable;
    }

    private static final List<String> LINES = new ArrayList<>();

    private Check() {
    }

    /** Runs one test and records whether it passed. */
    public static void test(String id, Body body) {
        try {
            body.run();
            LINES.add("PASS\t" + id + "\t");
        } catch (AssertionError e) {
            LINES.add("FAIL\t" + id + "\t" + clean(e.getMessage()));
        } catch (Throwable t) {
            Throwable cause = t;
            if (t instanceof java.lang.reflect.InvocationTargetException && t.getCause() != null) {
                cause = t.getCause();
            }
            String detail = cause.getMessage() == null ? "" : ": " + cause.getMessage();
            LINES.add("FAIL\t" + id + "\tYour code threw " + cause.getClass().getSimpleName() + clean(detail)
                    + ". Read the message: it points to the line that needs attention.");
        }
    }

    /** Fails the current test with a message unless the values are equal. */
    public static void eq(Object expected, Object actual, String what) {
        if (!Objects.equals(expected, actual)) {
            throw new AssertionError(what + ": expected " + show(expected) + " but got " + show(actual) + ".");
        }
    }

    /** Compares two decimal values with a small tolerance. */
    public static void near(double expected, double actual, String what) {
        if (Double.isNaN(actual) || Math.abs(expected - actual) > 0.005) {
            throw new AssertionError(what + ": expected " + expected + " but got " + actual + ".");
        }
    }

    /** Fails the current test with a message unless the condition holds. */
    public static void ok(boolean condition, String message) {
        if (!condition) {
            throw new AssertionError(message);
        }
    }

    /** Runs code that should throw the given exception type, and returns that exception. */
    public static Throwable throwsType(Class<? extends Throwable> type, Body body, String what) {
        try {
            body.run();
        } catch (Throwable t) {
            if (type.isInstance(t)) {
                return t;
            }
            throw new AssertionError(what + ": expected " + type.getSimpleName() + " but the code threw "
                    + t.getClass().getSimpleName() + ".");
        }
        throw new AssertionError(what + ": expected " + type.getSimpleName() + " but nothing was thrown.");
    }

    /** Runs code that should throw an exception whose class has the given simple name. */
    public static Throwable throwsNamed(String simpleName, Body body, String what) {
        try {
            body.run();
        } catch (Throwable t) {
            if (t.getClass().getSimpleName().equals(simpleName)) {
                return t;
            }
            throw new AssertionError(what + ": expected " + simpleName + " but the code threw "
                    + t.getClass().getSimpleName() + ".");
        }
        throw new AssertionError(what + ": expected " + simpleName + " but nothing was thrown.");
    }

    /** Captures everything printed to System.out while the body runs. */
    public static String captureOut(Body body) throws Throwable {
        PrintStream original = System.out;
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        System.setOut(new PrintStream(buffer, true, StandardCharsets.UTF_8));
        try {
            body.run();
        } finally {
            System.out.flush();
            System.setOut(original);
        }
        return buffer.toString(StandardCharsets.UTF_8).replace("\r\n", "\n");
    }

    /** Writes the results file that the course page reads. */
    public static void finish(String[] args) throws Exception {
        String text = String.join("\n", LINES) + "\n";
        if (args.length > 0) {
            Files.writeString(Path.of(args[0]), text, StandardCharsets.UTF_8);
        } else {
            System.out.print(text);
        }
    }

    private static String show(Object value) {
        if (value instanceof String) {
            return "\"" + value + "\"";
        }
        return String.valueOf(value);
    }

    private static String clean(String text) {
        if (text == null) {
            return "";
        }
        return text.replace('\t', ' ').replace('\n', ' ').replace('\r', ' ');
    }
}
