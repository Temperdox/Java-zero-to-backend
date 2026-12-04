import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class ContactBook {

    // Maps each name to a phone number.
    private final Map<String, String> contacts = new HashMap<>();

    // Adds a contact. Returns false and changes nothing if the name is already in the book.
    public boolean add(String name, String phone) {
        // TODO
        return false;
    }

    // Returns the phone number for a name, or null if the name is not in the book.
    public String findPhone(String name) {
        // TODO
        return null;
    }

    // Removes a contact. Returns true if a contact was removed.
    public boolean remove(String name) {
        // TODO
        return false;
    }

    // Returns how many contacts are in the book.
    public int size() {
        // TODO
        return 0;
    }

    // Returns all names in alphabetical order.
    public List<String> sortedNames() {
        // TODO: copy the keys into a List and sort it
        return new ArrayList<>();
    }

    // Returns how many different phone numbers are in the book.
    // Two people who share one household phone count once. Use a Set.
    public int countUniquePhones() {
        // TODO
        return 0;
    }

    public static void main(String[] args) {
        ContactBook book = new ContactBook();
        book.add("Priya", "555-0101");
        book.add("Jonas", "555-0199");
        book.add("Aiyana", "555-0101");
        System.out.println(book.sortedNames());
        System.out.println("Jonas: " + book.findPhone("Jonas"));
        System.out.println("Unique phones: " + book.countUniquePhones());
    }
}
