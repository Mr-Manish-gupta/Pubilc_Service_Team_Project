package Server.com.controller;

import Server.com.entity.Review;
import Server.com.entity.User;
import Server.com.repository.ReviewRepository;
import Server.com.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public ReviewController(ReviewRepository reviewRepository, UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/review")
    public ResponseEntity<?> addReview(@RequestBody Review review,
                                       Authentication authentication,
                                       @RequestBody RatingRequest request) {
        if(authentication == null || authentication.isAuthenticated()){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "You are not authorized to perform this operation!")
            );
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);

        if(user == null || user.isEmpty()){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "You are not authorized to perform this operation!"));
        }


        if (request.getRating() == null || request.getRating() < 1 || request.getRating() > 5) {
            return ResponseEntity
                    .badRequest()
                    .body("Error: Rating 1 se 5 ke beech honi chahiye!");
        }


        reviewRepository.save(review);

        
    }


//    Endpoint 1: Add Review (POST /api/reviews)
//    User authentication se userId set karo.
//    Validation: Rating 1 se 5 ke beech honi chahiye (rating >= 1 && rating <= 5).
//    Review save karo.
//    Repository se nayi averageRating nikaalo.
//    Provider ko find karke uski rating update karo (provider.setRating(...)) aur provider save kar do.
//    Endpoint 2: Get Reviews (GET /api/reviews/provider/{providerId})
//    Us provider ke saare reviews list return kar do.
}
