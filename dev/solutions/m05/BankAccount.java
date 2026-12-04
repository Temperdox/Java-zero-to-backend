public class BankAccount {

    private final String owner;
    private double balance;

    public BankAccount(String owner, double openingBalance) {
        this.owner = owner;
        this.balance = openingBalance;
    }

    public String getOwner() {
        return owner;
    }

    public double getBalance() {
        return balance;
    }

    public boolean deposit(double amount) {
        if (amount <= 0) {
            return false;
        }
        balance += amount;
        return true;
    }

    public boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            return false;
        }
        balance -= amount;
        return true;
    }

    public static void main(String[] args) {
        BankAccount account = new BankAccount("Amara", 100.0);
        account.deposit(50.0);
        account.withdraw(30.0);
        System.out.println(account.getOwner() + " has " + account.getBalance());
        System.out.println("Withdraw 500 allowed? " + account.withdraw(500.0));
    }
}
