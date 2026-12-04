public class HasherTests {
    static byte[] fixedSalt() {
        byte[] salt = new byte[16];
        for (int i = 0; i < 16; i++) {
            salt[i] = (byte) i;
        }
        return salt;
    }

    public static void main(String[] args) throws Exception {
        Check.test("salt", () -> {
            byte[] a = PasswordHasher.newSalt();
            byte[] b = PasswordHasher.newSalt();
            Check.eq(16, a.length, "newSalt().length");
            Check.ok(!java.util.Arrays.equals(a, b), "Two calls to newSalt() returned the same bytes. Fill the array with SecureRandom.");
        });
        Check.test("known-hash", () ->
                Check.eq("ppsXnjrdPB4KryJ6DrOqKqhkWrhv7PbKAMF1Eml8cZ4=", PasswordHasher.hash("correct horse battery staple", fixedSalt()),
                        "hash(\"correct horse battery staple\", salt 0..15)"));
        Check.test("salt-changes-hash", () -> {
            byte[] other = fixedSalt();
            other[0] = 99;
            Check.ok(!PasswordHasher.hash("secret-pass", fixedSalt()).equals(PasswordHasher.hash("secret-pass", other)),
                    "The same password with a different salt should give a different hash.");
        });
        Check.test("matches", () -> {
            byte[] salt = fixedSalt();
            String stored = PasswordHasher.hash("open sesame 42", salt);
            Check.eq(true, PasswordHasher.matches("open sesame 42", salt, stored), "matches() with the right password");
            Check.eq(false, PasswordHasher.matches("open sesame 43", salt, stored), "matches() with the wrong password");
        });
        Check.finish(args);
    }
}
