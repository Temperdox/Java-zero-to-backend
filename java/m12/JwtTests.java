public class JwtTests {
    static final String KNOWN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJuYWRpYSIsImV4cCI6MTkwMDAwMDAwMH0.dFsvYG1S7Z7eSlNrYF0pdWUu-CudVunDMGSAM6THC3A";
    static final String PAYLOAD = "{\"sub\":\"nadia\",\"exp\":1900000000}";

    public static void main(String[] args) throws Exception {
        Check.test("sign", () -> Check.eq(KNOWN, Jwt.sign(PAYLOAD, "course-secret"), "sign(payload, \"course-secret\")"));
        Check.test("verify", () -> Check.eq(true, Jwt.verify(KNOWN, "course-secret"), "verify(a correct token)"));
        Check.test("wrong-secret", () -> Check.eq(false, Jwt.verify(KNOWN, "another-secret"), "verify(token, a different secret)"));
        Check.test("tampered", () -> {
            String[] parts = KNOWN.split("\\.");
            String forged = Jwt.base64Url("{\"sub\":\"admin\",\"exp\":1900000000}".getBytes(java.nio.charset.StandardCharsets.UTF_8));
            Check.eq(false, Jwt.verify(parts[0] + "." + forged + "." + parts[2], "course-secret"), "verify(a token whose payload was changed)");
        });
        Check.test("malformed", () -> {
            Check.eq(false, Jwt.verify("not-a-token", "course-secret"), "verify(\"not-a-token\")");
            Check.eq(false, Jwt.verify("a.b", "course-secret"), "verify(\"a.b\")");
            Check.eq(false, Jwt.verify(null, "course-secret"), "verify(null)");
        });
        Check.test("payload", () -> Check.eq(PAYLOAD, Jwt.payload(KNOWN), "payload(token)"));
        Check.test("expiry", () -> {
            Check.eq(true, Jwt.isValid(KNOWN, "course-secret", 1899999999L), "isValid one second before exp");
            Check.eq(false, Jwt.isValid(KNOWN, "course-secret", 1900000000L), "isValid at the exp time");
            Check.eq(false, Jwt.isValid(Jwt.sign("{\"sub\":\"nadia\"}", "course-secret"), "course-secret", 0L), "isValid for a token with no exp");
        });
        Check.finish(args);
    }
}
