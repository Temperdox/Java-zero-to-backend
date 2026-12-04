// A checked exception for withdrawals that are larger than the balance.
class InsufficientFundsException extends Exception {
    public InsufficientFundsException(String message) {
        super(message);
    }
}

public class SafeBankAccount {

    private final String owner;
    private double balance;

    // Throw IllegalArgumentException if owner is null or blank, or if openingBalance is negative.
    public SafeBankAccount(String owner, double openingBalance) {
        // TODO: validate first, then store
        this.owner = owner;
        this.balance = openingBalance;
    }

    public String getOwner() {
        return owner;
    }

    public double getBalance() {
        return balance;
    }

    // Throw IllegalArgumentException if amount is zero or less.
    public void deposit(double amount) {
        // TODO
        balance += amount;
    }

    // Throw IllegalArgumentException if amount is zero or less.
    // Throw InsufficientFundsException if amount is more than the balance.
    // When an exception is thrown, the balance must not change.
    public void withdraw(double amount) throws InsufficientFundsException {
        // TODO
        balance -= amount;
    }

    // Turns text such as "42.50" into a number.
    // If the text is null or not a number, throw an IllegalArgumentException whose message
    // contains "not a number", and pass the original exception as the cause.
    public static double parseAmount(String text) {
        // TODO: use try and catch around Double.parseDouble
        return Double.parseDouble(text);
    }

    public static void main(String[] args) {
        SafeBankAccount account = new SafeBankAccount("Sofia", 40.0);
        try {
            account.withdraw(100.0);
        } catch (InsufficientFundsException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        try {
            parseAmount("twelve");
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        System.out.println("Balance is still " + account.getBalance());
    }
}
