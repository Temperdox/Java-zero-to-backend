class InsufficientFundsException extends Exception {
    public InsufficientFundsException(String message) {
        super(message);
    }
}

public class SafeBankAccount {

    private final String owner;
    private double balance;

    public SafeBankAccount(String owner, double openingBalance) {
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("Owner name is required.");
        }
        if (openingBalance < 0) {
            throw new IllegalArgumentException("Opening balance cannot be negative.");
        }
        this.owner = owner;
        this.balance = openingBalance;
    }

    public String getOwner() {
        return owner;
    }

    public double getBalance() {
        return balance;
    }

    public void deposit(double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Deposit must be more than zero.");
        }
        balance += amount;
    }

    public void withdraw(double amount) throws InsufficientFundsException {
        if (amount <= 0) {
            throw new IllegalArgumentException("Withdrawal must be more than zero.");
        }
        if (amount > balance) {
            throw new InsufficientFundsException("Balance is " + balance + ", requested " + amount + ".");
        }
        balance -= amount;
    }

    public static double parseAmount(String text) {
        if (text == null) {
            throw new IllegalArgumentException("The amount is not a number: no text was given.");
        }
        try {
            return Double.parseDouble(text);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("The amount is not a number: " + text, e);
        }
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
