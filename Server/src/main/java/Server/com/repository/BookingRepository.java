package Server.com.repository;

import Server.com.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository  extends JpaRepository<Booking, Integer> {

    List<Booking>findByUserIdOrderByBookingDateDesc(int userId);

    List<Booking> findByProviderIdOrderByBookingDateDesc(int providerId);
}
