public class TicketPrice {

    public static double price(int age, String day) {
        double price;
        if (age < 12) {
            price = 8.0;
        } else if (age >= 65) {
            price = 9.0;
        } else {
            price = 14.0;
        }
        switch (day) {
            case "TUESDAY":
                price = price - 3.0;
                break;
            case "SATURDAY":
            case "SUNDAY":
                price = price + 2.0;
                break;
            default:
                break;
        }
        return price;
    }

    public static void main(String[] args) {
        System.out.println("Child on Tuesday: " + price(9, "TUESDAY"));
        System.out.println("Adult on Saturday: " + price(34, "SATURDAY"));
        System.out.println("Senior on Monday: " + price(70, "MONDAY"));
    }
}
