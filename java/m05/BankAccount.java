public class BankAccount {

    // TODO: add two private fields: the owner's name and the balance.

    // Creates an account for an owner with an opening balance.
    public BankAccount(String owner, double openingBalance) {
        // TODO: store the values in the fields
    }

    public String getOwner() {
        // TODO
        return "";
    }

    public double getBalance() {
        // TODO
        return 0.0;
    }

    // Adds money. Amounts of zero or less are refused: return false and change nothing.
    public boolean deposit(double amount) {
        // TODO
        return false;
    }

    // Takes money out. Refuse (return false, change nothing) if the amount is zero or less,
    // or if it is more than the balance.
    public boolean withdraw(double amount) {
        // TODO
        return false;
    }

    public static void main(String[] args) {
        BankAccount account = new BankAccount("Amara", 100.0);
        account.deposit(50.0);
        account.withdraw(30.0);
        System.out.println(account.getOwner() + " has " + account.getBalance());
        System.out.println("Withdraw 500 allowed? " + account.withdraw(500.0));
    }
}
