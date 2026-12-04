import java.io.*;
import java.lang.reflect.*;
import java.net.*;
import java.util.*;

public class CourseRunner {
    /** Runs cls.main(args) from dir in a fresh class loader. Returns 0, or 1 after an uncaught exception. */
    public static int run(String dir, String cls, String[] args) {
        PrintStream out = System.out;
        PrintStream err = System.err;
        try (URLClassLoader loader = new URLClassLoader(new URL[] { new File(dir).toURI().toURL() }, CourseRunner.class.getClassLoader())) {
            Method main = Class.forName(cls, true, loader).getMethod("main", String[].class);
            main.invoke(null, (Object) args);
            return 0;
        } catch (InvocationTargetException e) {
            restore(out, err);
            Throwable cause = e.getCause();
            List<StackTraceElement> frames = new ArrayList<>();
            for (StackTraceElement f : cause.getStackTrace()) {
                String c = f.getClassName();
                if (c.startsWith("jdk.internal.reflect") || c.startsWith("java.lang.reflect") || c.startsWith("java.lang.invoke") || c.equals("CourseRunner")) break;
                frames.add(f);
            }
            cause.setStackTrace(frames.toArray(new StackTraceElement[0]));
            System.err.print("Exception in thread \"main\" ");
            cause.printStackTrace();
            return 1;
        } catch (Throwable t) {
            restore(out, err);
            System.err.println("Could not start " + cls + ": " + t);
            return 1;
        } finally {
            restore(out, err);
        }
    }

    private static void restore(PrintStream out, PrintStream err) {
        System.out.flush();
        System.err.flush();
        System.setOut(out);
        System.setErr(err);
    }
}
