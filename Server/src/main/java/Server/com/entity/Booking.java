package Server.com.entity;


import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "booking")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(name = "user_id", nullable = false)
    private  Integer userId;

    @Column(name = "provider_id", nullable = false)
    private  Integer providerId;

    @Column(nullable = false)
    private LocalDateTime bookingDate;

    @Column(length = 255)
    private String serviceAddress;

    @Column(length = 50)
    private String notes;

    @Builder.Default
    @Column(nullable = false, length = 30)
    private String status = "PENDING";

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

}
