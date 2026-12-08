package Server.com.controller;

import Server.com.entity.Provider;
import Server.com.entity.Review;
import Server.com.entity.User;
import Server.com.repository.ProviderRepository;
import Server.com.repository.ReviewRepository;
import Server.com.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;

    public ReviewController(ReviewRepository reviewRepository,
                            UserRepository userRepository,
                            ProviderRepository providerRepository) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.providerRepository = providerRepository;
    }

    // Add Review (POST /api/reviews)
    @PostMapping
    public ResponseEntity<?> addReview(@RequestBody Review review,
                                       Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "You are not authorized to perform this operation!")
            );
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "User not found! Please login again."));
        }

        if (review.getProviderId() == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Provider ID is required"));
        }

        Provider provider = providerRepository.findById(review.getProviderId()).orElse(null);
        if (provider == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Provider not found"));
        }

        if (review.getRating() == null || review.getRating() < 1 || review.getRating() > 5) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Rating must be between 1 and 5"));
        }

        review.setUserId(user.getId());
        Review savedReview = reviewRepository.save(review);

        Double avgRating = reviewRepository.getAverageRating(provider.getId());
        if (avgRating != null) {
            provider.setRating(BigDecimal.valueOf(avgRating).setScale(1, RoundingMode.HALF_UP));
            providerRepository.save(provider);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(savedReview);
    }

    // Get Reviews for a Provider (GET /api/reviews/provider/{providerId})
    @GetMapping("/provider/{providerId}")
    public ResponseEntity<List<Review>> getReviewsByProvider(@PathVariable Integer providerId) {
        return ResponseEntity.ok(reviewRepository.findByProviderId(providerId));
    }
}
