public class BillSplitter {

    // Builds a one-line receipt for a meal shared by several people.
    //
    // Every amount of money is in cents, as a whole number: 8450 cents is $84.50.
    // tipPercent is a percentage of the bill, not money: 18 means an 18 percent tip.
    //
    // The receipt line at the bottom is already written. It uses eight variables that do not
    // exist yet, so Java reports "cannot find symbol" for each one until you create it.
    public static String receipt(String customer, int billCents, int tipPercent, int people) {
        int tipCents = billCents * tipPercent / 100;
        int totalCents = billCents + tipCents;
        int eachCents = totalCents / people;
        int leftoverCents = totalCents % people;
        boolean evenSplit = leftoverCents == 0;
        double eachDollars = eachCents / 100.0;
        int dollarsEach = (int) eachDollars;
        char currency = '$';

        // Already written for you: do not change this line.
        String summary = customer + ": bill " + billCents + " + tip " + tipCents + " = " + totalCents
                + " cents. Each pays " + currency + eachDollars + " (" + dollarsEach + " whole dollars), "
                + leftoverCents + " cents left over, even split: " + evenSplit;
        return summary;
    }

    public static void main(String[] args) {
        // For Ada this prints:
        // Ada: bill 8450 + tip 1521 = 9971 cents. Each pays $33.23 (33 whole dollars), 2 cents left over, even split: false
        System.out.println(receipt("Ada", 8450, 18, 3));
        System.out.println(receipt("Lin", 4000, 20, 4));
    }
}
