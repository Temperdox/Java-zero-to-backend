public class FizzBuzz {

    public static String line(int n) {
        if (n % 15 == 0) {
            return "FizzBuzz";
        } else if (n % 3 == 0) {
            return "Fizz";
        } else if (n % 5 == 0) {
            return "Buzz";
        }
        return String.valueOf(n);
    }

    public static String upTo(int n) {
        String result = "";
        for (int i = 1; i <= n; i++) {
            if (i > 1) {
                result = result + "\n";
            }
            result = result + line(i);
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(upTo(15));
    }
}
