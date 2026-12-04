public class GuessingGame {

    public static String feedback(int secret, int guess) {
        if (guess < secret) {
            return "Too low";
        } else if (guess > secret) {
            return "Too high";
        }
        return "Correct";
    }

    public static int guessesNeeded(int secret, int[] guesses) {
        int count = 0;
        boolean found = false;
        for (int guess : guesses) {
            count++;
            if (guess == secret) {
                found = true;
                break;
            }
        }
        if (!found) {
            return -1;
        }
        return count;
    }

    public static int halvingGuesses(int secret, int max) {
        int low = 1;
        int high = max;
        int count = 0;
        int guess;
        do {
            guess = (low + high) / 2;
            count++;
            if (guess < secret) {
                low = guess + 1;
            } else if (guess > secret) {
                high = guess - 1;
            }
        } while (guess != secret);
        return count;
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
