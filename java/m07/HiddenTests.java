import java.util.List;

public class HiddenTests {
    public static void main(String[] args) throws Exception {
        Check.test("add-find", () -> {
            ContactBook b = new ContactBook();
            Check.eq(true, b.add("Priya", "555-0101"), "add(\"Priya\", \"555-0101\")");
            Check.eq("555-0101", b.findPhone("Priya"), "findPhone(\"Priya\")");
        });
        Check.test("find-missing", () -> {
            ContactBook b = new ContactBook();
            Check.eq(null, b.findPhone("Nobody"), "findPhone(\"Nobody\") on an empty book");
        });
        Check.test("no-duplicates", () -> {
            ContactBook b = new ContactBook();
            b.add("Jonas", "555-0199");
            Check.eq(false, b.add("Jonas", "555-0000"), "adding \"Jonas\" a second time");
            Check.eq("555-0199", b.findPhone("Jonas"), "Jonas's phone after the refused add");
            Check.eq(1, b.size(), "size()");
        });
        Check.test("remove", () -> {
            ContactBook b = new ContactBook();
            b.add("Mateo", "555-0142");
            Check.eq(true, b.remove("Mateo"), "remove(\"Mateo\")");
            Check.eq(false, b.remove("Mateo"), "remove(\"Mateo\") a second time");
            Check.eq(0, b.size(), "size() after removing");
        });
        Check.test("sorted", () -> {
            ContactBook b = new ContactBook();
            b.add("Zoe", "1");
            b.add("Amir", "2");
            b.add("Keiko", "3");
            Check.eq(List.of("Amir", "Keiko", "Zoe"), b.sortedNames(), "sortedNames()");
        });
        Check.test("unique-phones", () -> {
            ContactBook b = new ContactBook();
            b.add("Priya", "555-0101");
            b.add("Jonas", "555-0199");
            b.add("Aiyana", "555-0101");
            Check.eq(2, b.countUniquePhones(), "countUniquePhones() with two people sharing a phone");
        });
        Check.finish(args);
    }
}
