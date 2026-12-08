package Server.com.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController //API Bnata hai
@CrossOrigin(origins = "*")
public class HomeController {

    @GetMapping("/api/home") //Homepage ka URL define karta hai
    public String home() {
        return "Welcome to Local Services Directory!";
    }
}
