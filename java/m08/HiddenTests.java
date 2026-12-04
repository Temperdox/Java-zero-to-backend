public class HiddenTests {
    public static void main(String[] args) throws Exception {
        Check.test("valid-account", () -> {
            SafeBankAccount a = new SafeBankAccount("Sofia", 40.0);
            Check.near(40.0, a.getBalance(), "getBalance()");
        });
        Check.test("bad-owner", () -> {
            Check.throwsType(IllegalArgumentException.class, () -> new SafeBankAccount(null, 10), "new SafeBankAccount(null, 10)");
            Check.throwsType(IllegalArgumentException.class, () -> new SafeBankAccount("   ", 10), "new SafeBankAccount(\"   \", 10)");
        });
        Check.test("negative-opening", () ->
                Check.throwsType(IllegalArgumentException.class, () -> new SafeBankAccount("Ravi", -1), "new SafeBankAccount(\"Ravi\", -1)"));
        Check.test("bad-deposit", () -> {
            SafeBankAccount a = new SafeBankAccount("Ravi", 10);
            Check.throwsType(IllegalArgumentException.class, () -> a.deposit(0), "deposit(0)");
            Check.throwsType(IllegalArgumentException.class, () -> a.deposit(-20), "deposit(-20)");
            Check.near(10.0, a.getBalance(), "balance after refused deposits");
        });
        Check.test("bad-withdraw", () -> {
            SafeBankAccount a = new SafeBankAccount("Ravi", 10);
            Check.throwsType(IllegalArgumentException.class, () -> a.withdraw(-5), "withdraw(-5)");
            Check.near(10.0, a.getBalance(), "balance after a refused withdrawal");
        });
        Check.test("insufficient", () -> {
            SafeBankAccount a = new SafeBankAccount("Ravi", 10);
            Check.throwsType(InsufficientFundsException.class, () -> a.withdraw(10.5), "withdraw(10.5) with a balance of 10");
            Check.near(10.0, a.getBalance(), "balance after the refused withdrawal");
            a.withdraw(10);
            Check.near(0.0, a.getBalance(), "balance after withdrawing exactly 10");
        });
        Check.test("parse-ok", () -> Check.near(42.5, SafeBankAccount.parseAmount("42.50"), "parseAmount(\"42.50\")"));
        Check.test("parse-bad", () -> {
            Throwable t = Check.throwsType(IllegalArgumentException.class, () -> SafeBankAccount.parseAmount("twelve"), "parseAmount(\"twelve\")");
            Check.ok(t.getMessage() != null && t.getMessage().contains("not a number"), "The exception message should contain \"not a number\".");
            Check.ok(t.getCause() instanceof NumberFormatException, "Pass the original NumberFormatException as the cause.");
            Check.throwsType(IllegalArgumentException.class, () -> SafeBankAccount.parseAmount(null), "parseAmount(null)");
        });
        Check.finish(args);
    }
}
