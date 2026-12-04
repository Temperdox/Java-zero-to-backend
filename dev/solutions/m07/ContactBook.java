import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class ContactBook {

    private final Map<String, String> contacts = new HashMap<>();

    public boolean add(String name, String phone) {
        if (contacts.containsKey(name)) {
            return false;
        }
        contacts.put(name, phone);
        return true;
    }

    public String findPhone(String name) {
        return contacts.get(name);
    }

    public boolean remove(String name) {
        return contacts.remove(name) != null;
    }

    public int size() {
        return contacts.size();
    }

    public List<String> sortedNames() {
        List<String> names = new ArrayList<>(contacts.keySet());
        Collections.sort(names);
        return names;
    }

    public int countUniquePhones() {
        Set<String> phones = new HashSet<>(contacts.values());
        return phones.size();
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
