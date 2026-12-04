public class GuessTests {
    public static void main(String[] args) throws Exception {
        Check.test("feedback", () -> {
            Check.eq("Too low", GuessingGame.feedback(42, 10), "feedback(42, 10)");
            Check.eq("Too high", GuessingGame.feedback(42, 90), "feedback(42, 90)");
            Check.eq("Correct", GuessingGame.feedback(42, 42), "feedback(42, 42)");
        });
        Check.test("needed-basic", () ->
                Check.eq(4, GuessingGame.guessesNeeded(42, new int[] {50, 25, 37, 42}), "guessesNeeded(42, {50, 25, 37, 42})"));
        Check.test("needed-first", () ->
                Check.eq(1, GuessingGame.guessesNeeded(7, new int[] {7, 3, 7}), "guessesNeeded(7, {7, 3, 7})"));
        Check.test("needed-stops", () ->
                Check.eq(3, GuessingGame.guessesNeeded(42, new int[] {50, 25, 42, 42}), "guessesNeeded(42, {50, 25, 42, 42})"));
        Check.test("needed-never", () -> {
            Check.eq(-1, GuessingGame.guessesNeeded(5, new int[] {1, 2, 3}), "guessesNeeded(5, {1, 2, 3})");
            Check.eq(-1, GuessingGame.guessesNeeded(5, new int[0]), "guessesNeeded(5, {})");
        });
        Check.test("halving", () -> {
            Check.eq(1, GuessingGame.halvingGuesses(50, 100), "halvingGuesses(50, 100)");
            Check.eq(7, GuessingGame.halvingGuesses(42, 100), "halvingGuesses(42, 100)");
            Check.eq(4, GuessingGame.halvingGuesses(7, 10), "halvingGuesses(7, 10)");
        });
        Check.test("halving-edges", () -> {
            Check.eq(1, GuessingGame.halvingGuesses(1, 1), "halvingGuesses(1, 1)");
            Check.eq(6, GuessingGame.halvingGuesses(1, 100), "halvingGuesses(1, 100)");
            Check.eq(7, GuessingGame.halvingGuesses(100, 100), "halvingGuesses(100, 100)");
        });
        Check.finish(args);
    }
}
