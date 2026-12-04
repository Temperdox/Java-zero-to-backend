import java.lang.reflect.Constructor;
import java.lang.reflect.Modifier;

public class BuilderTests {
    public static void main(String[] args) throws Exception {
        Check.test("full", () -> {
            User u = User.builder().name("Yusuf").email("yusuf@example.com").age(29).admin(true).build();
            Check.eq("Yusuf", u.getName(), "getName()");
            Check.eq("yusuf@example.com", u.getEmail(), "getEmail()");
            Check.eq(29, u.getAge(), "getAge()");
            Check.eq(true, u.isAdmin(), "isAdmin()");
        });
        Check.test("defaults", () -> {
            User u = User.builder().email("li@example.com").name("Li").build();
            Check.eq(0, u.getAge(), "getAge() when age was never set");
            Check.eq(false, u.isAdmin(), "isAdmin() when admin was never set");
        });
        Check.test("missing", () -> {
            Check.throwsType(IllegalStateException.class, () -> User.builder().email("a@example.com").build(), "build() without a name");
            Check.throwsType(IllegalStateException.class, () -> User.builder().name("Ana").build(), "build() without an email");
            Check.throwsType(IllegalStateException.class, () -> User.builder().name(" ").email("a@example.com").build(), "build() with a blank name");
        });
        Check.test("negative-age", () ->
                Check.throwsType(IllegalStateException.class, () -> User.builder().name("Ana").email("a@example.com").age(-2).build(), "build() with age -2"));
        Check.test("private-constructor", () -> {
            for (Constructor<?> c : User.class.getDeclaredConstructors()) {
                Check.ok(Modifier.isPrivate(c.getModifiers()), "User's constructors should stay private so the Builder is the only way in.");
            }
        });
        Check.finish(args);
    }
}
