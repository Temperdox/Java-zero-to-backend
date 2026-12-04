public class MathUtils {

    // Returns the larger of two whole numbers.
    public static int max(int a, int b) {
        // TODO
        return 0;
    }

    // Overload: returns the largest of three whole numbers. Reuse max(int, int).
    public static int max(int a, int b, int c) {
        // TODO
        return 0;
    }

    // Overload: returns the larger of two decimal numbers.
    public static double max(double a, double b) {
        // TODO
        return 0.0;
    }

    // Returns true if n is a prime number. Numbers below 2 are not prime.
    public static boolean isPrime(int n) {
        // TODO
        return false;
    }

    // Keeps value inside the range from min to max (inclusive).
    // clamp(15, 0, 10) returns 10, clamp(-4, 0, 10) returns 0, clamp(6, 0, 10) returns 6.
    public static int clamp(int value, int min, int max) {
        // TODO
        return 0;
    }

    // Returns the average of the values, or 0.0 for an empty array.
    public static double average(int[] values) {
        // TODO
        return 0.0;
    }

    public static void main(String[] args) {
        System.out.println("max(3, 9) = " + max(3, 9));
        System.out.println("max(3, 9, 4) = " + max(3, 9, 4));
        System.out.println("max(2.5, 1.5) = " + max(2.5, 1.5));
        System.out.println("isPrime(13) = " + isPrime(13));
        System.out.println("clamp(15, 0, 10) = " + clamp(15, 0, 10));
        System.out.println("average({2, 4, 9}) = " + average(new int[] {2, 4, 9}));
    }
}
