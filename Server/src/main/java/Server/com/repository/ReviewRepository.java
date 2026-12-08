package Server.com.repository;

import Server.com.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Integer> {

    List<Review> findByProviderId(Integer providerId);

    @Query("SELECT AVG (r.rating) FROM Review r WHERE  r.providerId = : providerId") double getAverageRating(Integer providerId);
}
