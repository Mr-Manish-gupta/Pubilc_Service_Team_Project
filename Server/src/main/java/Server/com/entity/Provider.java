package Server.com.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "service_providers")
public class Provider {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "user_id")
    private Integer userId;

    @Column(name = "category_id")
    private Integer categoryId;

    @Column(name = "business_name", nullable = false, length = 150)
    private String businessName;

    @Column(name = "service_name", nullable = false, length = 100)
    private String serviceName;

    private String description;
    private String phone;
    private String address;
    private String city;

    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    @Column(precision = 2, scale = 1)
    private BigDecimal rating;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public Provider() {
    }

    public Integer getId() { return id; }
    public Integer getUserId() { return userId; }
    public Integer getCategoryId() { return categoryId; }
    public String getBusinessName() { return businessName; }
    public String getServiceName() { return serviceName; }
    public String getDescription() { return description; }
    public String getPhone() { return phone; }
    public String getAddress() { return address; }
    public String getCity() { return city; }
    public BigDecimal getPrice() { return price; }
    public BigDecimal getRating() { return rating; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setUserId(Integer userId) { this.userId = userId; }
    public void setCategoryId(Integer categoryId) { this.categoryId = categoryId; }
    public void setBusinessName(String businessName) { this.businessName = businessName; }
    public void setServiceName(String serviceName) { this.serviceName = serviceName; }
    public void setDescription(String description) { this.description = description; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setAddress(String address) { this.address = address; }
    public void setCity(String city) { this.city = city; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public void setRating(BigDecimal rating) { this.rating = rating; }
}