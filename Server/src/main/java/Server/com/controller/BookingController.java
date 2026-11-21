package Server.com.controller;


import Server.com.entity.Booking;
import Server.com.entity.Provider;
import Server.com.entity.User;
import Server.com.repository.BookingRepository;
import Server.com.repository.ProviderRepository;
import Server.com.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static tools.jackson.databind.type.LogicalType.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {


    private final BookingRepository bookingRepository;
    private final ProviderRepository  providerRepository;
    private final UserRepository  userRepository;

    public BookingController(BookingRepository bookingRepository,
                             ProviderRepository providerRepository,
                             UserRepository userRepository){
        this.bookingRepository = bookingRepository;
        this.providerRepository = providerRepository;
        this.userRepository = userRepository;
    }

    @PutMapping
    public ResponseEntity<?> createBooking(@RequestBody Booking booking,
                                           Authentication authentication){
        if(authentication == null || !authentication.isAuthenticated()){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(java.util.Map.of("message", "Please login to book a service"));
        }


        String email = authentication.getName();
        Optional<User> user = userRepository.findByEmail(email);

        if(user.isEmpty() || user == null){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(java.util.Map.of("message", "Please login to book a service"));

        }


        Provider provider = providerRepository.findById(booking.getProviderId()).orElse(null);
        if (provider == null){
            return ResponseEntity.badRequest().body(java.util.Map.of("message", "Provider not found"));
        }

        if(provider.getUserId() != null && provider.getUserId().equals(user.get().getId())){
            return ResponseEntity.badRequest().body(java.util.Map.of("message", "You cannot book your own service"));
        }

        booking.setUserId(user.get().getId());
        booking.setProviderId(provider.getId());
        booking.setStatus("PENDING");

        if(booking.getBookingDate() == null){
            booking.setBookingDate(LocalDateTime.now().plusDays(1));
        }

        Booking saved = bookingRepository.save(booking);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/my-booking")
    public ResponseEntity<?> myBooking(Authentication authentication){
        if(authentication == null){
            return ResponseEntity.badRequest().body("Please login to book a service");
        }

        String email = authentication.getName();
        Optional<User> customer = Optional.ofNullable(userRepository.findByEmail(email).orElse(null));
        List<Booking> Booking = bookingRepository.findByProviderIdOrderByBookingDateDesc(customer.get().getId());
        return ResponseEntity.ok(Booking);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Integer id,
                                          @RequestBody Map<String , String > status,
                                          Authentication authentication){
        if(authentication == null){
            return ResponseEntity.badRequest().body("Please login to book a service");
        }

        String newStatus = status.get("newStatus");
        if(newStatus == null){
            return  ResponseEntity.badRequest().body("Please check your status");
        }

        Booking booking = bookingRepository.findById(id).orElse(null);
        if(booking == null){
            return ResponseEntity.badRequest().body("Booking not found");
        }

        newStatus = newStatus.toUpperCase();
        if(!List.of("PENDING", "CONFIRMED", "COMPLETED", "CANCELLED").contains(newStatus)){
            return ResponseEntity.badRequest().body("Please check your status");
        }


        booking.setStatus(newStatus);
        bookingRepository.save(booking);

        return ResponseEntity.ok().body(java.util.Map.of("message","Booking status updated to " + newStatus, "booking", booking));
    }
}
