package Server.com.controller;

import Server.com.entity.Provider;
import Server.com.entity.User;
import Server.com.repository.CategoryRepository;
import Server.com.repository.ProviderRepository;
import Server.com.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/providers")
@CrossOrigin(origins = "*")
public class ProviderController {

    private final ProviderRepository providerRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    public ProviderController(
            ProviderRepository providerRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository) {

        this.providerRepository = providerRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    // Get all providers
    @GetMapping
    public List<Provider> getProviders() {
        return providerRepository.findAll();
    }

    // Get provider by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getProviderById(@PathVariable Integer id) {

        return providerRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Search by service name
    @GetMapping("/search")
    public List<Provider> searchByService(
            @RequestParam String service) {

        return providerRepository
                .findByServiceNameContainingIgnoreCase(service);
    }

    // Filter by city
    @GetMapping("/city")
    public List<Provider> filterByCity(
            @RequestParam String city) {

        return providerRepository
                .findByCityContainingIgnoreCase(city);
    }

    // Filter by category
    @GetMapping("/category/{categoryId}")
    public List<Provider> filterByCategory(
            @PathVariable Integer categoryId) {

        return providerRepository.findByCategoryId(categoryId);
    }

    // Filter by maximum price
    @GetMapping("/price")
    public List<Provider> filterByPrice(
            @RequestParam BigDecimal maxPrice) {

        return providerRepository
                .findByPriceLessThanEqual(maxPrice);
    }

    // Filter by minimum rating
    @GetMapping("/rating")
    public List<Provider> filterByRating(
            @RequestParam BigDecimal minRating) {

        return providerRepository
                .findByRatingGreaterThanEqual(minRating);
    }

    // Register provider
    @PostMapping
    public ResponseEntity<?> addProvider(
            @RequestBody Provider provider,
            Authentication authentication) {


        // check the user are authenticated
        if((authentication == null) || !authentication.isAuthenticated()){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login to register a service"));
        }

        String email = authentication.getName();
        User loggedUser = userRepository.findByEmail(email).orElse(null);

        if(loggedUser == null){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message","User not found! Please try again "));
        }

        provider.setUserId(loggedUser.getId());

        if (provider.getBusinessName() == null ||
                provider.getBusinessName().isBlank() ||
                provider.getServiceName() == null ||
                provider.getServiceName().isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Business name and service name are required"
                    ));
        }

        if (provider.getCategoryId() == null ||
                !categoryRepository.existsById(provider.getCategoryId())) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Please select a valid service category"
                    ));
        }

        if (provider.getPrice() != null &&
                provider.getPrice().compareTo(BigDecimal.ZERO) < 0) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Price cannot be negative"
                    ));
        }

        Provider savedProvider =
                providerRepository.save(provider);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedProvider);
    }

    @GetMapping({"/my-service", "/my-services"})
    public ResponseEntity<?> getMyService(Authentication authentication){
        if(authentication == null || !authentication.isAuthenticated()){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login to view your services"));
        }

        String email = authentication.getName();
        User loggedUser = userRepository.findByEmail(email).orElse(null);

        if(loggedUser == null){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message","User not found! Please try again "));
        }

        List<Provider> myService = providerRepository.findByUserId(loggedUser.getId());
        return ResponseEntity.ok(myService);
    }


    @PutMapping("/{id}")
    public ResponseEntity<?> updateProvider(
            @PathVariable Integer id,
            @RequestBody Provider updatedData,
            Authentication authentication
    ){
        if(authentication == null || !authentication.isAuthenticated()){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login to update a service"));
        }

        Provider provider = providerRepository.findById(id).orElse(null);
        if(provider == null){
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message","Provider not found!"));
        }


        String email = authentication.getName();
        User loggedUser = userRepository.findByEmail(email).orElse(null);

        if(loggedUser == null){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message","User not found! Please try again "));
        }

        boolean isOwner = provider.getUserId() != null && provider.getUserId().equals(loggedUser.getId());
        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));


        if(!isOwner && !isAdmin){
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message","You are not authorized to perform this operation"));
        }

        if (updatedData.getServiceName() != null) provider.setServiceName(updatedData.getServiceName());
        if (updatedData.getCategoryId() != null) provider.setCategoryId(updatedData.getCategoryId());
        if (updatedData.getPrice() != null) provider.setPrice(updatedData.getPrice());
        if (updatedData.getDescription() != null) provider.setDescription(updatedData.getDescription());
        if (updatedData.getPhone() != null) provider.setPhone(updatedData.getPhone());
        if (updatedData.getAddress() != null) provider.setAddress(updatedData.getAddress());
        if (updatedData.getCity() != null) provider.setCity(updatedData.getCity());
        if (updatedData.getBusinessName() != null) provider.setBusinessName(updatedData.getBusinessName());

        Provider saved = providerRepository.save(provider);
        return ResponseEntity.ok(saved);
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProvider(@PathVariable Integer id,
                                            Authentication authentication){
        if(authentication == null || !authentication.isAuthenticated()){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login to delete a service"));
        }

        Provider provider = providerRepository.findById(id).orElse(null);
        if (provider == null){
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message","Provider not found!"));
        }

        String email = authentication.getName();
        User loggedUser = userRepository.findByEmail(email).orElse(null);

        if(loggedUser == null){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message","User not found! Please try again "));
        }

        boolean isOwner = provider.getUserId() != null && provider.getUserId().equals(loggedUser.getId());
        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));


        if(!isOwner && !isAdmin){
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message","You are not authorized to perform this operation"));
        }

        providerRepository.delete(provider);
        return ResponseEntity.ok(Map.of("message","Provider successfully deleted!"));
    }

    @GetMapping("/filter")
    public ResponseEntity<?> getProviders(
            @RequestParam(required = false) String service,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Integer categoryId
    ){
        List<Provider>providers  = providerRepository.filterProviders(
                service, city, categoryId, maxPrice);
            return  ResponseEntity.ok(providers);

    }
}