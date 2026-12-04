public class MathUtils {

    public static int max(int a, int b) {
        return a > b ? a : b;
    }

    public static int max(int a, int b, int c) {
        return max(max(a, b), c);
    }

    public static double max(double a, double b) {
        return a > b ? a : b;
    }

    public static boolean isPrime(int n) {
        if (n < 2) {
            return false;
        }
        for (int i = 2; (long) i * i <= n; i++) {
            if (n % i == 0) {
                return false;
            }
        }
        return true;
    }

    public static int clamp(int value, int min, int max) {
        if (value < min) {
            return min;
        }
        if (value > max) {
            return max;
        }
        return value;
    }

    public static double average(int[] values) {
        if (values.length == 0) {
            return 0.0;
        }
        double sum = 0;
        for (int value : values) {
            sum += value;
        }
        return sum / values.length;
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
