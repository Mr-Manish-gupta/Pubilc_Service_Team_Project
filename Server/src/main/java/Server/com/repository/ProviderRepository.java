package Server.com.repository;

import Server.com.entity.Provider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface ProviderRepository extends JpaRepository<Provider, Integer> {

    List<Provider> findByCityContainingIgnoreCase(String city);

    List<Provider> findByServiceNameContainingIgnoreCase(String serviceName);

    List<Provider> findByUserId(Integer userId);

    List<Provider> findByCategoryId(Integer categoryId);

    List<Provider> findByPriceLessThanEqual(java.math.BigDecimal price);

    List<Provider> findByRatingGreaterThanEqual(java.math.BigDecimal rating);

    @Query("SELECT p FROM Provider p WHERE (:service IS NULL OR LOWER(p.serviceName) LIKE LOWER(CONCAT('%', :service, '%'))) AND (:city IS NULL OR LOWER(p.city) LIKE LOWER(CONCAT('%', :city, '%'))) AND (:categoryId IS NULL OR p.categoryId = :categoryId) AND (:maxPrice IS NULL OR p.price <= :maxPrice)")
    List<Provider> filterProviders(@Param("service") String service,
                                   @Param("city") String city,
                                   @Param("categoryId") Integer categoryId,
                                   @Param("maxPrice") BigDecimal maxPrice);
}