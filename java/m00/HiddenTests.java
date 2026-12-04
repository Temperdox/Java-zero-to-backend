public class HiddenTests {
    public static void main(String[] args) throws Exception {
        Check.test("first-line", () -> {
            String out = Check.captureOut(() -> Main.main(new String[0]));
            String[] lines = out.split("\n");
            Check.eq("Hello, Java!", lines[0].strip(), "The first line printed");
        });
        Check.test("second-line", () -> {
            String out = Check.captureOut(() -> Main.main(new String[0]));
            String[] lines = out.split("\n");
            Check.ok(lines.length >= 2, "Only one line was printed. Add a second System.out.println statement.");
            Check.eq("I am ready to build.", lines[1].strip(), "The second line printed");
        });
        Check.test("two-lines", () -> {
            String out = Check.captureOut(() -> Main.main(new String[0]));
            Check.eq(2, out.strip().split("\n").length, "The number of lines printed");
        });
        Check.finish(args);
    }
}
