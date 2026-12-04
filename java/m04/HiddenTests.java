public class HiddenTests {
    public static void main(String[] args) throws Exception {
        Check.test("max-two", () -> {
            Check.eq(9, MathUtils.max(3, 9), "max(3, 9)");
            Check.eq(-2, MathUtils.max(-2, -8), "max(-2, -8)");
        });
        Check.test("max-three", () -> {
            Check.eq(9, MathUtils.max(3, 9, 4), "max(3, 9, 4)");
            Check.eq(12, MathUtils.max(1, 5, 12), "max(1, 5, 12)");
            Check.eq(7, MathUtils.max(7, 7, 7), "max(7, 7, 7)");
        });
        Check.test("max-double", () -> Check.near(2.5, MathUtils.max(2.5, 1.5), "max(2.5, 1.5)"));
        Check.test("prime", () -> {
            Check.eq(true, MathUtils.isPrime(2), "isPrime(2)");
            Check.eq(true, MathUtils.isPrime(13), "isPrime(13)");
            Check.eq(true, MathUtils.isPrime(97), "isPrime(97)");
            Check.eq(false, MathUtils.isPrime(15), "isPrime(15)");
            Check.eq(false, MathUtils.isPrime(49), "isPrime(49)");
        });
        Check.test("prime-small", () -> {
            Check.eq(false, MathUtils.isPrime(1), "isPrime(1)");
            Check.eq(false, MathUtils.isPrime(0), "isPrime(0)");
            Check.eq(false, MathUtils.isPrime(-7), "isPrime(-7)");
        });
        Check.test("clamp", () -> {
            Check.eq(10, MathUtils.clamp(15, 0, 10), "clamp(15, 0, 10)");
            Check.eq(0, MathUtils.clamp(-4, 0, 10), "clamp(-4, 0, 10)");
            Check.eq(6, MathUtils.clamp(6, 0, 10), "clamp(6, 0, 10)");
        });
        Check.test("average", () -> {
            Check.near(5.0, MathUtils.average(new int[] {2, 4, 9}), "average({2, 4, 9})");
            Check.near(2.5, MathUtils.average(new int[] {2, 3}), "average({2, 3})");
            Check.near(0.0, MathUtils.average(new int[0]), "average({})");
        });
        Check.finish(args);
    }
}
