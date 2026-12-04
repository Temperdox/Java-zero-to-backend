public class GuessingGame {

    // Returns "Too low" if guess is below secret, "Too high" if above, or "Correct".
    public static String feedback(int secret, int guess) {
        // TODO
        return "";
    }

    // A player makes the guesses in order. Return how many guesses it took to reach
    // the secret, counting the correct one. If no guess is correct, return -1.
    // guessesNeeded(42, new int[] {50, 25, 42, 42}) returns 3.
    // Use a for loop over the array, and stop it with break as soon as the secret is found.
    public static int guessesNeeded(int secret, int[] guesses) {
        // TODO: a for loop with break
        return -1;
    }

    // A smart player always guesses the middle of the numbers still possible.
    // The secret is between 1 and max. Start with low = 1 and high = max, then repeat:
    //   guess (low + high) / 2 and count it;
    //   if it is the secret, stop;
    //   if it is too low, the secret is above it: low = guess + 1;
    //   if it is too high, the secret is below it: high = guess - 1.
    // Return how many guesses it took. halvingGuesses(42, 100) returns 7 (50, 25, 37, 43, 40, 41, 42).
    // You cannot know the number of guesses in advance, so use a while or do-while loop.
    public static int halvingGuesses(int secret, int max) {
        // TODO: a while or do-while loop
        return 0;
    }

    public static void main(String[] args) {
        int secret = 42;
        int[] guesses = {50, 25, 37, 42};
        for (int guess : guesses) {
            System.out.println(guess + ": " + feedback(secret, guess));
        }
        System.out.println("Guesses needed: " + guessesNeeded(secret, guesses));
        System.out.println("Halving guesses for 42 in 1 to 100: " + halvingGuesses(42, 100));
    }
}
