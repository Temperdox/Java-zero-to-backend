import java.lang.reflect.Field;
import java.lang.reflect.Modifier;

public class HiddenTests {
    public static void main(String[] args) throws Exception {
        Check.test("constructor", () -> {
            BankAccount a = new BankAccount("Amara", 100.0);
            Check.eq("Amara", a.getOwner(), "getOwner()");
            Check.near(100.0, a.getBalance(), "getBalance() after new BankAccount(\"Amara\", 100.0)");
        });
        Check.test("deposit", () -> {
            BankAccount a = new BankAccount("Luis", 10.0);
            Check.eq(true, a.deposit(25.5), "deposit(25.5)");
            Check.near(35.5, a.getBalance(), "balance after depositing 25.5");
        });
        Check.test("deposit-refused", () -> {
            BankAccount a = new BankAccount("Luis", 10.0);
            Check.eq(false, a.deposit(0), "deposit(0)");
            Check.eq(false, a.deposit(-5), "deposit(-5)");
            Check.near(10.0, a.getBalance(), "balance after refused deposits");
        });
        Check.test("withdraw", () -> {
            BankAccount a = new BankAccount("Mei", 80.0);
            Check.eq(true, a.withdraw(30.0), "withdraw(30.0)");
            Check.near(50.0, a.getBalance(), "balance after withdrawing 30.0");
            Check.eq(true, a.withdraw(50.0), "withdraw(50.0) of the whole balance");
            Check.near(0.0, a.getBalance(), "balance after withdrawing everything");
        });
        Check.test("withdraw-refused", () -> {
            BankAccount a = new BankAccount("Mei", 80.0);
            Check.eq(false, a.withdraw(80.01), "withdraw(80.01) with a balance of 80.0");
            Check.eq(false, a.withdraw(-1), "withdraw(-1)");
            Check.near(80.0, a.getBalance(), "balance after refused withdrawals");
        });
        Check.test("separate-objects", () -> {
            BankAccount a = new BankAccount("Ada", 5.0);
            BankAccount b = new BankAccount("Kofi", 7.0);
            a.deposit(10.0);
            Check.near(7.0, b.getBalance(), "the second account's balance after a deposit into the first");
            Check.ok(!a.getOwner().equals(b.getOwner()), "Each object needs its own owner. Are the fields static?");
        });
        Check.test("encapsulation", () -> {
            Field[] fields = BankAccount.class.getDeclaredFields();
            Check.ok(fields.length >= 2, "BankAccount needs at least two fields: the owner and the balance.");
            for (Field f : fields) {
                Check.ok(Modifier.isPrivate(f.getModifiers()), "The field '" + f.getName() + "' should be private.");
                Check.ok(!Modifier.isStatic(f.getModifiers()), "The field '" + f.getName() + "' should not be static.");
            }
        });
        Check.finish(args);
    }
}
