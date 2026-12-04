public class FizzBuzzTests {
    public static void main(String[] args) throws Exception {
        Check.test("plain-number", () -> {
            Check.eq("1", FizzBuzz.line(1), "line(1)");
            Check.eq("7", FizzBuzz.line(7), "line(7)");
        });
        Check.test("fizz", () -> {
            Check.eq("Fizz", FizzBuzz.line(3), "line(3)");
            Check.eq("Fizz", FizzBuzz.line(9), "line(9)");
        });
        Check.test("buzz", () -> {
            Check.eq("Buzz", FizzBuzz.line(5), "line(5)");
            Check.eq("Buzz", FizzBuzz.line(20), "line(20)");
        });
        Check.test("fizzbuzz", () -> {
            Check.eq("FizzBuzz", FizzBuzz.line(15), "line(15)");
            Check.eq("FizzBuzz", FizzBuzz.line(45), "line(45)");
        });
        Check.test("up-to", () -> {
            Check.eq("1\n2\nFizz", FizzBuzz.upTo(3), "upTo(3)");
            Check.eq("1\n2\nFizz\n4\nBuzz", FizzBuzz.upTo(5), "upTo(5)");
        });
        Check.test("up-to-one", () -> Check.eq("1", FizzBuzz.upTo(1), "upTo(1)"));
        Check.finish(args);
    }
}
