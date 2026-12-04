public class HiddenTests {
    public static void main(String[] args) throws Exception {
        Check.test("example", () -> Check.eq("Ada: bill 8450 + tip 1521 = 9971 cents. Each pays $33.23 (33 whole dollars), 2 cents left over, even split: false",
                BillSplitter.receipt("Ada", 8450, 18, 3), "receipt(\"Ada\", 8450, 18, 3)"));
        Check.test("even-split", () -> Check.eq("Lin: bill 4000 + tip 800 = 4800 cents. Each pays $12.0 (12 whole dollars), 0 cents left over, even split: true",
                BillSplitter.receipt("Lin", 4000, 20, 4), "receipt(\"Lin\", 4000, 20, 4)"));
        Check.test("whole-cents", () -> Check.eq("Kai: bill 999 + tip 149 = 1148 cents. Each pays $5.74 (5 whole dollars), 0 cents left over, even split: true",
                BillSplitter.receipt("Kai", 999, 15, 2), "receipt(\"Kai\", 999, 15, 2), where the tip is 149.85 cents"));
        Check.test("leftover", () -> Check.eq("Ana: bill 1000 + tip 100 = 1100 cents. Each pays $3.66 (3 whole dollars), 2 cents left over, even split: false",
                BillSplitter.receipt("Ana", 1000, 10, 3), "receipt(\"Ana\", 1000, 10, 3)"));
        Check.test("no-tip", () -> Check.eq("Max: bill 2500 + tip 0 = 2500 cents. Each pays $25.0 (25 whole dollars), 0 cents left over, even split: true",
                BillSplitter.receipt("Max", 2500, 0, 1), "receipt(\"Max\", 2500, 0, 1)"));
        Check.finish(args);
    }
}
