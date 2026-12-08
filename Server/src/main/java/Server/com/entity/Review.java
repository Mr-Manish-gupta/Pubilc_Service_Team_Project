package Server.com.entity;

import jakarta.persistence.*;
import lombok.*;
import org.antlr.v4.runtime.misc.NotNull;

import java.time.LocalDateTime;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Getter
@Setter
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(length = 100)
    private int providerId;

    @Column(unique = true)
    private int userId;

    @NotNull(message = "Rating is importend")
    @Min(value = 1 , message = "Rating value min 1")
    @Max(value = 5 , message = "Rating value max 5")
    private Integer rating;

    @Column(length = 150)
    private String comment;

    private LocalDateTime createdAt;


}
