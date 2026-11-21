package Server.com;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController //API Bnata hai
public class HomeController {

    @GetMapping("/api/home") //Homepage ka URL define karta hai
    public String home() {
        return "Welcome to Local Services Directory!";
    }
}
