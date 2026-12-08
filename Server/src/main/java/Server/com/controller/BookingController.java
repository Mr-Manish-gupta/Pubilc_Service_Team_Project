package Server.com.controller;

import Server.com.entity.Booking;
import Server.com.entity.Provider;
import Server.com.entity.User;
import Server.com.repository.BookingRepository;
import Server.com.repository.ProviderRepository;
import Server.com.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    private final BookingRepository bookingRepository;
    private final ProviderRepository providerRepository;
    private final UserRepository userRepository;

    public BookingController(BookingRepository bookingRepository,
                             ProviderRepository providerRepository,
                             UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.providerRepository = providerRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Booking booking,
                                           Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login to book a service"));
        }

        String email = authentication.getName();
        Optional<User> user = userRepository.findByEmail(email);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "User not found! Please login again."));
        }

        if (booking.getProviderId() == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Provider ID is required"));
        }

        Provider provider = providerRepository.findById(booking.getProviderId()).orElse(null);
        if (provider == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Provider not found"));
        }

        if (provider.getUserId() != null && provider.getUserId().equals(user.get().getId())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "You cannot book your own service"));
        }

        booking.setUserId(user.get().getId());
        booking.setProviderId(provider.getId());
        booking.setStatus("PENDING");

        if (booking.getBookingDate() == null) {
            booking.setBookingDate(LocalDateTime.now().plusDays(1));
        }

        Booking saved = bookingRepository.save(booking);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping({"/my-booking", "/my-bookings"})
    public ResponseEntity<?> myBooking(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login to view your bookings"));
        }

        String email = authentication.getName();
        Optional<User> customer = userRepository.findByEmail(email);
        if (customer.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "User not found"));
        }

        List<Booking> bookings = bookingRepository.findByUserIdOrderByBookingDateDesc(customer.get().getId());
        return ResponseEntity.ok(bookings);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Integer id,
                                          @RequestBody Map<String, String> status,
                                          Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login to update booking status"));
        }

        String newStatus = status.getOrDefault("status", status.get("newStatus"));
        if (newStatus == null || newStatus.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Status is required"));
        }

        Booking booking = bookingRepository.findById(id).orElse(null);
        if (booking == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Booking not found"));
        }

        newStatus = newStatus.toUpperCase();
        if (!List.of("PENDING", "CONFIRMED", "COMPLETED", "CANCELLED").contains(newStatus)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid status value"));
        }

        booking.setStatus(newStatus);
        bookingRepository.save(booking);

        return ResponseEntity.ok(Map.of("message", "Booking status updated to " + newStatus, "booking", booking));
    }
}
